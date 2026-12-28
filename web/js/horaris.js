// Càlcul de les assemblees. Sense DOM: també s'executa als tests amb node.

export const DIES = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
const DURADA_HORES = 2; // Una assemblea es continua mostrant com a "pròxima" fins que acaba

const DIA_MS = 24 * 60 * 60 * 1000;
const aData = (iso) => new Date(`${iso}T00:00:00Z`);
const aIso = (data) => data.toISOString().slice(0, 10);
export const suma = (iso, dies) => aIso(new Date(aData(iso).getTime() + dies * DIA_MS));
export const diaSetmana = (iso) => DIES[(aData(iso).getUTCDay() + 6) % 7];
export const diesEntre = (a, b) => Math.round((aData(b) - aData(a)) / DIA_MS);

const dataValida = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !isNaN(aData(iso)) && aIso(aData(iso)) === iso;

/** Retorna una còpia neta i ordenada de la configuració, o llança un Error amb un missatge per mostrar. */
export function valida(config) {
  const horari = {};
  for (const dia of DIES) {
    const classes = config?.horari?.[dia] ?? [];
    if (!Array.isArray(classes)) throw new Error(`L'horari de ${dia} no és vàlid.`);
    const netes = classes.map((c) => ({ hora: String(c?.hora ?? ''), nom: String(c?.nom ?? '').trim() }));
    for (const c of netes) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.hora)) throw new Error(`Falta l'hora d'una classe de ${dia}.`);
      if (!c.nom) throw new Error(`Falta el nom de la classe de ${dia} a les ${c.hora}.`);
    }
    if (new Set(netes.map((c) => c.hora)).size !== netes.length) {
      throw new Error(`Hi ha dues classes a la mateixa hora ${dia}.`);
    }
    if (netes.length) horari[dia] = netes.sort((a, b) => a.hora.localeCompare(b.hora));
  }
  if (!Object.keys(horari).length) throw new Error('Afegeix almenys una classe.');

  const data = String(config?.inici?.data ?? '');
  const hora = String(config?.inici?.hora ?? '');
  if (!dataValida(data)) throw new Error('Tria la data de la primera assemblea.');
  const dia = diaSetmana(data);
  if (!horari[dia]) throw new Error(`La primera assemblea cau en ${dia}, i aquest dia no té classes.`);
  if (!horari[dia].some((c) => c.hora === hora)) throw new Error('Tria la classe de la primera assemblea.');
  return { inici: { data, hora }, horari };
}

/**
 * Genera les assemblees sense fi, a partir d'una configuració validada.
 * Cada assemblea és dues setmanes i un dia després de l'anterior; si aquell dia no té classes, passa al
 * següent que en tingui. Quan un dia té més d'una classe, cada vegada que surt es fa servir la següent.
 */
export function* assemblees({ inici, horari }) {
  const torn = {};
  let data = inici.data;
  torn[diaSetmana(data)] = horari[diaSetmana(data)].findIndex((c) => c.hora === inici.hora);
  while (true) {
    const dia = diaSetmana(data);
    const classe = horari[dia][torn[dia] ?? 0];
    torn[dia] = ((torn[dia] ?? 0) + 1) % horari[dia].length;
    yield { data, dia, ...classe };
    data = suma(data, 15);
    while (!horari[diaSetmana(data)]) data = suma(data, 1);
  }
}

export function assembleesFins(config, fins) {
  const llista = [];
  for (const a of assemblees(config)) {
    if (a.data > fins) return llista;
    llista.push(a);
  }
}

/** Les pròximes `quantes` assemblees que encara no han acabat. `ara` és {data, minuts} a Barcelona. */
export function properes(config, ara, quantes) {
  const llista = [];
  for (const a of assemblees(config)) {
    const [h, m] = a.hora.split(':').map(Number);
    if (a.data > ara.data || (a.data === ara.data && ara.minuts < (h + DURADA_HORES) * 60 + m)) llista.push(a);
    if (llista.length === quantes) return llista;
  }
}

/** Data i hora de Barcelona, sigui on sigui qui mira la pàgina. */
export function araBarcelona(instant = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(instant).map((p) => [p.type, p.value]));
  return { data: `${parts.year}-${parts.month}-${parts.day}`, minuts: Number(parts.hour) * 60 + Number(parts.minute) };
}
