import { DIES, diesEntre } from './horaris.js';

const ARREL = new URL('../', import.meta.url);

export async function carrega(nom) {
  const resposta = await fetch(new URL(`data/${nom}.json?t=${Date.now()}`, ARREL), { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`No s'ha pogut carregar ${nom} (${resposta.status}).`);
  return resposta.json();
}

/** Els festius són un extra: si fallen, la pàgina ha de continuar funcionant. */
export const carregaFestius = () => carrega('festius').catch(() => ({}));

export function el(etiqueta, props = {}, ...fills) {
  const node = Object.assign(document.createElement(etiqueta), props);
  node.append(...fills.filter((f) => f !== null && f !== undefined));
  return node;
}

export function dataText(iso, opcions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat('ca', { ...opcions, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

function quanFalta(avui, data) {
  const dies = diesEntre(avui, data);
  return dies === 0 ? 'Avui' : dies === 1 ? 'Demà' : `D'aquí a ${dies} dies`;
}

const festiuNode = (nom) => (nom ? el('span', { className: 'festiu' }, `🎉 Festiu: ${nom}`) : null);

export function targeta(a, avui, festius) {
  return el('section', { className: 'targeta' },
    el('p', { className: 'falta' }, quanFalta(avui, a.data)),
    el('p', { className: 'quan' }, dataText(a.data, { weekday: 'long', day: 'numeric', month: 'long' })),
    el('p', { className: 'hora' }, `${a.hora} h`),
    el('p', { className: 'classe' }, `En horari de ${a.nom}`),
    festiuNode(festius[a.data]));
}

export function llista(assemblees, festius) {
  const ol = el('ol', { className: 'llista' });
  let any = '';
  for (const a of assemblees) {
    if (a.data.slice(0, 4) !== any) {
      any = a.data.slice(0, 4);
      ol.append(el('li', { className: 'any' }, any));
    }
    ol.append(el('li', { className: festius[a.data] ? 'es-festiu' : '' },
      el('span', { className: 'data' }, dataText(a.data, { weekday: 'long', day: 'numeric', month: 'long' })),
      el('span', { className: 'hora' }, a.hora),
      el('span', { className: 'classe' }, a.nom),
      festiuNode(festius[a.data])));
  }
  return ol;
}

export function setmana(horari) {
  return el('dl', { className: 'setmana' }, ...DIES.filter((d) => horari[d]).map((d) => el('div', {},
    el('dt', {}, d), ...horari[d].map((c) => el('dd', {}, el('b', {}, c.hora), ` ${c.nom}`)))));
}

export function anysSenseFestius(assemblees, festius) {
  const publicats = new Set(Object.keys(festius).map((d) => d.slice(0, 4)));
  return [...new Set(assemblees.map((a) => a.data.slice(0, 4)))].filter((any) => !publicats.has(any));
}

export function avisFestius(assemblees, festius) {
  const anys = anysSenseFestius(assemblees, festius);
  return anys.length ? el('p', { className: 'nota' }, `Encara no tenim els festius de ${anys.join(', ')}: comprova'ls a mà.`) : null;
}

export const errorNode = (e) => el('p', { className: 'missatge error' }, e.message);
