import re
import time
from datetime import date, datetime, timedelta

import requests

from settings import logger, FESTIUS_ICS_URL

CACHE_SECONDS = 24 * 60 * 60  # The bot is always running, so refresh once a day
RETRY_SECONDS = 5 * 60  # If the service is down do not retry on every message

_festius = {}
_next_fetch = 0.0
_warned_years = set()


def parse_ics(text: str) -> dict[date, str]:
    """Return a dict of {date: holiday name} from the ICS text"""
    text = re.sub(r'\r?\n[ \t]', '', text)  # Join folded lines
    festius = {}
    for event in text.split('BEGIN:VEVENT')[1:]:
        start = re.search(r'^DTSTART[^:\r\n]*:(\d{8})', event, re.M)
        end = re.search(r'^DTEND[^:\r\n]*:(\d{8})', event, re.M)
        name = re.search(r'^SUMMARY[^:\r\n]*:(.*)', event, re.M)
        if not start or not name:
            continue
        day = datetime.strptime(start[1], '%Y%m%d').date()
        # DTEND is exclusive
        last = datetime.strptime(end[1], '%Y%m%d').date() if end else day
        clean_name = re.sub(r'\\(.)', r'\1', name[1]).strip()
        festius[day] = clean_name
        while day + timedelta(days=1) < last:
            day += timedelta(days=1)
            festius[day] = clean_name
    return festius


def _get_festius() -> dict[date, str]:
    global _festius, _next_fetch
    if time.monotonic() >= _next_fetch:
        try:
            response = requests.get(FESTIUS_ICS_URL, timeout=10)
            response.raise_for_status()
            festius = parse_ics(response.content.decode('utf-8'))
            if not festius:
                raise ValueError("no holidays found on the response")
            _festius = festius
            _next_fetch = time.monotonic() + CACHE_SECONDS
        except (requests.RequestException, ValueError) as e:
            # Keep the previous holidays, if any
            logger.warning(f"Can't get the Barcelona holidays, activities may not be marked: {e}")
            _next_fetch = time.monotonic() + RETRY_SECONDS
    return _festius


def get_festiu(day: datetime):
    """Name of the Barcelona holiday on this day, None if is not a holiday (or is unknown)"""
    festius = _get_festius()
    if festius and day.year not in {d.year for d in festius} and day.year not in _warned_years:
        _warned_years.add(day.year)
        logger.warning(f"Barcelona holidays of {day.year} are not published yet")
    return festius.get(day.date())
