import locale
import logging

# Origin of the rotation: the first activity is the one AFTER this date. It is set two full
# rotations before 2027-01-13 so that day falls on the third wednesday slot (20:00 Boxa).
START_DATE = "2026-07-28"
# Start counting from this date
# Using to hide the first activities if needed. (for example the next activity is on friday but
# is a festivity and you want to show the next activity on monday. So, start from here to hide the
# friday activity
# Used on function
COUNT_FROM = "2027-01-12"

# Saturday (11:00 Jujitsu) is left out on purpose: no assemblies on saturdays
SCHEDULES = '''
{
    "monday": { "18:00": "💥Thai", "20:00": "🥊Boxa" },
    "tuesday": { "18:00": "🥋Calistenia i Ninjutsu", "19:30": "💥Thai" },
    "wednesday": { "17:00": "✊No Mixte", "18:30": "💥Thai", "20:00": "🥊Boxa" },
    "thursday": { "19:30": "💥Thai" },
    "friday": { "17:00": "✊No Mixte", "19:00": "🏋️‍♂️Entrenament Lliure" }
}
'''

# SCHEDULES = '''
# {
#     "monday": { "18:00": "💥Thai", "20:30": "🥊Box" },
#     "tuesday": { "18:00": "🥋Ninjutsu", "19:30": "💥Thai" },
#     "wednesday": { "18:00": "💥Thai", "20:30": "🥊Box" },
#     "thursday": { "18:00": "🥋Ninjutsu", "19:30": "💥Thai" },
#     "friday": { "17:30": "🏋️‍♂️Entrenament Lliure" }
# }
# '''

# Barcelona holidays (state, Catalonia and local ones), from the city council:
# https://ajuntament.barcelona.cat/calendarifestius/
FESTIUS_ICS_URL="https://ajuntament.barcelona.cat/calendarifestius/files/calendarifestius_ca.ics"

BANNED_MESSAGE=["🤖","No tens permisos per fer això"]

PROPERES_COUNT=4 # Number of next classes to show

# GANCIO_URL="https://des.convoca.la"
# GANCIO_URL="http://192.168.0.19:13120"
GANCIO_URL="https://bcn.convoca.la"
GANCIO_IMG="cine.jpg"
GANCIO_TITLE="Assamblea Gimnàs La Cinètika"
GANCIO_DESCRIPTION="Assamblea del gimnàs La Cinètika. Més informació a https://lacinetika.wordpress.com/gimnas/"
GANCIO_TAGS=["gimnàs", "assemblea", "La Cinetika", "autogestió", "Assamblea Gim La Cinètika"]
GANCIO_PLACE_ID=54 # https://bcn.convoca.la/api/places/

# Enable logging
logging.basicConfig(format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
                    level=logging.INFO)
logger = logging.getLogger(__name__)

# locale.setlocale(locale.LC_TIME, 'de_DE')

MISSATGE_BENVINGUDA="""
Hola!

Gràcies per l'interès en el nostre projecte. Abans de res volem deixar clar que això no és un gimnàs ordinari, som un centre social okupat i autogestionat, les activitats que es fan són gratuïtes, però la participació en l'espai en una o altra activitat implica també la responsabilitat de participar en les assemblees, del projecte del gim quinzenalment, els torns de neteja i jornades de treball periòdicament. Això és important, així que us preguem que valoreu si us podreu comprometre, volem evitar la lògica de usuari i consum de l'espai, que estem acostumades a viure en el sistema capitalista.

Sobretot som un espai polític per la qual cosa venir a entrenar implica participar en l'activitat política i de gestió de l'espai.

Aquí (https://lacinetika.wordpress.com/gimnas/) pots veure totes les activitats regulars que hi ha ara mateix, però demanem a les persones noves que vulguin venir a entrenar que vinguin a una assemblea abans per poder-se presentar i donar-les la benvinguda i explicar com funciona bé l'espai.

Per això, abans de poder unir-te al grup d'entrenament hauries de passar  per l'assemblea del gimnàs per presentar-te i que parlem de com funciona el projecte.

Aquí unes octavetes que expliquen el projecte 🙂

https://lacinetika.files.wordpress.com/2023/10/octavila-castellano.pdf
"""

NEXT_ACT_IMAGE="web/activity.jpg"