from datetime import datetime

from calcular_siguiente_asamblea import properes_numero, next_activity_from_date, Activity, \
    find_start_date_from_activity, get_activities_between_dates

import unittest
from unittest.mock import patch

import requests

from utils import festius

class TestActivityFunctions(unittest.TestCase):

    def test_get_correct_start_date_from_date_we_want_to_be_the_next(self):
        # Given a date, we want to find the start date that will make the next activity the one we want
        # activity = Activity(("18:00", "💥Thai"), datetime(2024, 4, 10))
        date = datetime(2027, 1, 13, 20, 0)
        activity = Activity(("20:00", "🥊Boxa"), date)
        result = find_start_date_from_activity(activity)
        next = next_activity_from_date(datetime(2027, 1, 12), use_count_from=False, start_date=result)
        self.assertEqual(next.date, date)  # Ensure we get the correct start date
        self.assertEqual(next.name, activity.name)
        print("Found!", result)

    def test_first_assembly_of_2027(self):
        # Uses the START_DATE of the settings
        next = next_activity_from_date(datetime(2027, 1, 12), use_count_from=False)
        self.assertEqual(next.date, datetime(2027, 1, 13, 20, 0))
        self.assertEqual(next.name, "🥊Boxa")

    def test_mark_holidays(self):
        ics = ("BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20270517\r\nDTEND;VALUE=DATE:20270518\r\n"
               "SUMMARY:Pasqua Granada\r\nEND:VEVENT\r\n")
        boxa = ("20:00", "🥊Boxa")
        with patch.object(festius, '_get_festius', return_value=festius.parse_ics(ics)):
            self.assertIn("FESTIU: Pasqua Granada", Activity(boxa, datetime(2027, 5, 17)).telegram_repr)
            self.assertNotIn("FESTIU", Activity(boxa, datetime(2027, 5, 18)).telegram_repr)

    def test_holidays_service_down(self):
        with patch.object(festius, '_festius', {}), patch.object(festius, '_next_fetch', 0.0), \
                patch.object(festius.requests, 'get', side_effect=requests.ConnectionError("down")):
            self.assertNotIn("FESTIU", Activity(("20:00", "🥊Boxa"), datetime(2027, 5, 17)).telegram_repr)

    def test_get_next_activities_from_today(self):
        # Test the next X activities from today
        nexts = 30
        result = properes_numero(nexts)
        self.assertEqual(len(result), nexts)  # Ensure we get 10 activities
        msg = ""
        for activity in result:
            msg += "🌟" + activity.telegram_repr + "\n"
        print(msg)

    def tets_next_activity_from_date(self):
        # Calcular next from today
        print(next_activity_from_date(datetime.now()))
        print(next_activity_from_date(datetime(2024, 4, 10, 18, 0)))

    def test_get_activities_between_dates(self):
        # Calculate activity from origin to date
        activity_dates = get_activities_between_dates(datetime(2027, 12, 30))
        print("From now to endate", )
        for activity in activity_dates:
           print(activity.text_repr)




if __name__ == '__main__':
    unittest.main()

#
#
# def test():
#     msg = ""
#     # Find origin to fetch certain activity/date
#     # activity = Activity(("18:00", "💥Thai"), datetime(2024, 4, 10))
#     # activity = Activity(("18:00", "💥Thai"), datetime(2024, 5, 27))
#     # print(find_start_date_from_activity(activity))
#
#     # Calcular next from today
#     print(next_activity_from_date(datetime.now()))
#     print(next_activity_from_date(datetime(2024, 4, 10, 18, 0)))
#
#     # # Calcular properes
#     for activity in properes_numero(10):
#         # format the message
#         msg += "🌟" + activity.telegram_repr + "\n"
#     print(msg)
#
#     # Example usage
#     # end_date = "2024-01-27"
#     # end_date = datetime.strptime(end_date, '%Y-%m-%d')
#
#     # # Calculate next activity
#     # activity_dates = next_activity_from_date(end_date)
#     # print("Next activity", activity_dates)
#
#     # Calculate activity from origin to date
#     # activity_dates = get_activities_between_dates(datetime(2024, 10, 22))
#     # print("From now to endate", )
#     # for activity in activity_dates:
#     #    print(activity)
#
#     # Calculate activity by month
#     # year = 2024
#     # month = 2
#     # print("For month", year, month)
#
#     # Calculate activity dates for the specified month
#     # activity_dates_month = get_activites_of_a_month(year, month)
#     # for activity in activity_dates_month:
#     #     print(activity)
#
# test()
