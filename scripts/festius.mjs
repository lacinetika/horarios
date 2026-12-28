// Baixa els festius de Barcelona (estatals, catalans i locals) i els desa per a la web.
// El navegador no pot llegir aquest fitxer directament (CORS), per això es fa en publicar.
import { writeFile } from 'node:fs/promises';

const ICS = 'https://ajuntament.barcelona.cat/calendarifestius/files/calendarifestius_ca.ics';

const resposta = await fetch(ICS, { signal: AbortSignal.timeout(20000) });
if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
const text = (await resposta.text()).replace(/\r?\n[ \t]/g, '');
const festius = {};
for (const event of text.split('BEGIN:VEVENT').slice(1)) {
  const data = event.match(/^DTSTART[^:\r\n]*:(\d{4})(\d{2})(\d{2})/m);
  const nom = event.match(/^SUMMARY[^:\r\n]*:(.*)/m);
  if (data && nom) festius[data.slice(1).join('-')] = nom[1].replace(/\\(.)/g, '$1').trim();
}
if (Object.keys(festius).length < 10) throw new Error('El calendari de festius no té el format esperat');
const ordenats = Object.fromEntries(Object.entries(festius).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(new URL('../web/data/festius.json', import.meta.url), JSON.stringify(ordenats, null, 2) + '\n');
console.log(`${Object.keys(festius).length} festius desats`);
