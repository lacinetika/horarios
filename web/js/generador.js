import { DIES, araBarcelona, assembleesFins, diaSetmana, suma, valida } from './horaris.js';
import { avisFestius, carrega, carregaFestius, dataText, el, llista } from './ui.js';

const REPO = 'lacinetika/horarios';
const BRANCA = 'main';
const FITXER = 'web/data/horari.json';
const CLAU = 'cinetika-clau';

const $ = (id) => document.getElementById(id);
let festius = {};
let actual = null; // {config, assemblees} si el formulari és correcte

const filaClasse = ({ hora = '', nom = '' } = {}) => {
  const fila = el('div', { className: 'fila' },
    el('input', { type: 'time', value: hora, ariaLabel: 'Hora' }),
    el('input', { type: 'text', value: nom, placeholder: '🥊 Boxa', maxLength: 60, ariaLabel: 'Classe' }),
    el('button', { type: 'button', className: 'treu', ariaLabel: 'Treu la classe', onclick: () => { fila.remove(); calcula(); } }, '✕'));
  return fila;
};

function omple(config) {
  $('dies').replaceChildren(...DIES.map((dia) => {
    const files = el('div', { className: 'files' }, ...(config.horari[dia] ?? []).map(filaClasse));
    const bloc = el('fieldset', {}, el('legend', {}, dia), files,
      el('button', { type: 'button', className: 'afegeix', onclick: () => {
        files.append(filaClasse());
        files.lastChild.querySelector('input').focus();
        calcula();
      } }, '+ Afegeix una classe'));
    bloc.dataset.dia = dia;
    return bloc;
  }));
  $('data').value = config.inici.data;
  actualitzaHores(config.inici.hora);
  $('fins').value = `${Number(config.inici.data.slice(0, 4)) + 1}-01-31`;
  calcula();
}

function llegeixHorari() {
  return Object.fromEntries([...document.querySelectorAll('#dies fieldset')].map((bloc) => [bloc.dataset.dia,
    [...bloc.querySelectorAll('.fila')].map((fila) => {
      const [hora, nom] = fila.querySelectorAll('input');
      return { hora: hora.value, nom: nom.value };
    })]));
}

/** Les classes que es poden triar depenen del dia de la setmana de la primera assemblea. */
function actualitzaHores(triada = $('hora').value) {
  const classes = $('data').value ? llegeixHorari()[diaSetmana($('data').value)] : [];
  $('hora').replaceChildren(...classes.filter((c) => c.hora)
    .sort((a, b) => a.hora.localeCompare(b.hora))
    .map((c) => el('option', { value: c.hora, selected: c.hora === triada }, `${c.hora} ${c.nom}`)));
}

function calcula() {
  actualitzaHores();
  actual = null;
  try {
    const config = valida({ inici: { data: $('data').value, hora: $('hora').value }, horari: llegeixHorari() });
    const fins = $('fins').value;
    if (!fins || fins < config.inici.data) throw new Error('La data final ha de ser posterior a la primera assemblea.');
    if (fins > suma(config.inici.data, 366 * 5)) throw new Error('Es poden calcular cinc anys com a màxim.');
    const assemblees = assembleesFins(config, fins);
    actual = { config, assemblees };
    const nFestius = assemblees.filter((a) => festius[a.data]).length;
    $('resultat').replaceChildren(
      el('p', { className: 'resum' }, `${assemblees.length} assemblees, ${nFestius} en festiu`),
      ...[avisFestius(assemblees, festius)].filter(Boolean),
      llista(assemblees, festius));
  } catch (e) {
    $('resultat').replaceChildren(el('p', { className: 'missatge error' }, e.message));
  }
  for (const id of ['copia', 'enllac', 'desa']) $(id).disabled = !actual;
}

function missatge(text, classe = '') {
  $('estat').className = `missatge ${classe}`;
  $('estat').textContent = text;
}

async function copia(text, fet) {
  try {
    await navigator.clipboard.writeText(text);
    missatge(fet, 'be');
  } catch {
    missatge('El navegador no deixa copiar.', 'error');
  }
}

const aBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const deBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

async function github(clau, opcions = {}, consulta = '') {
  let resposta;
  try {
    resposta = await fetch(`https://api.github.com/repos/${REPO}/contents/${FITXER}${consulta}`, {
      cache: 'no-store', ...opcions,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${clau}` },
    });
  } catch {
    throw new Error("No s'ha pogut connectar amb GitHub.");
  }
  if (resposta.ok) return resposta.json();
  if (resposta.status === 401) throw new Error('La clau no és correcta o ha caducat.');
  if ([403, 404].includes(resposta.status)) throw new Error('Aquesta clau no té permís per desar.');
  if (resposta.status === 409) throw new Error('Algú altre ha desat alhora. Torna-ho a provar.');
  throw new Error(`GitHub ha respost amb un error (${resposta.status}).`);
}

async function desa(clau, config) {
  const { sha } = await github(clau, {}, `?ref=${BRANCA}`);
  await github(clau, {
    method: 'PUT',
    body: JSON.stringify({
      message: 'Actualitza els horaris des de la web',
      content: aBase64(JSON.stringify(config, null, 2) + '\n'), sha, branch: BRANCA,
    }),
  });
}

/** GitHub triga una estona a republicar la web: espera que serveixi l'horari nou. */
async function esperaPublicacio(config) {
  const esperat = JSON.stringify(config);
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 10000));
    const publicat = await carrega('horari').then(valida).catch(() => null);
    if (JSON.stringify(publicat) === esperat) return true;
  }
  return false;
}

$('formulari').addEventListener('input', calcula);
$('formulari').addEventListener('submit', (e) => e.preventDefault());

$('copia').onclick = () => copia(actual.assemblees.map((a) =>
  `🌟 ${dataText(a.data)}, ${a.hora} h, en horari de ${a.nom}${festius[a.data] ? ` 🎉 FESTIU: ${festius[a.data]}` : ''}`).join('\n'),
'Llista copiada.');

$('enllac').onclick = () => {
  const url = new URL(location.href);
  url.hash = `h=${encodeURIComponent(aBase64(JSON.stringify(actual.config)))}`;
  copia(url.href, 'Enllaç copiat. Qui l\'obri veurà aquesta proposta, sense desar-la.');
};

$('desa').onclick = () => {
  $('clau').value = localStorage.getItem(CLAU) ?? '';
  $('recorda').checked = Boolean($('clau').value);
  $('dialeg').showModal();
};
$('cancella').onclick = () => $('dialeg').close();

$('confirma').addEventListener('submit', async (e) => {
  e.preventDefault();
  const clau = $('clau').value.trim();
  const { config } = actual;
  $('dialeg').close();
  $('desa').disabled = true;
  missatge('Desant…');
  try {
    await desa(clau, config);
    if ($('recorda').checked) localStorage.setItem(CLAU, clau);
    else localStorage.removeItem(CLAU);
    missatge('Desat. La web s\'actualitzarà en un o dos minuts…', 'be');
    missatge(await esperaPublicacio(config)
      ? 'Publicat! La pàgina de la pròxima assemblea ja fa servir l\'horari nou.'
      : 'Desat, però la web encara no s\'ha actualitzat. Mira-ho d\'aquí a una estona.', 'be');
  } catch (error) {
    missatge(error.message, 'error');
  } finally {
    $('desa').disabled = !actual;
  }
});

async function inicia() {
  festius = await carregaFestius();
  const proposta = new URLSearchParams(location.hash.slice(1)).get('h');
  if (proposta) {
    try {
      omple(valida(JSON.parse(deBase64(proposta))));
      missatge('Estàs veient una proposta compartida. No és l\'horari oficial fins que es desi.');
      return;
    } catch {
      missatge('L\'enllaç de la proposta no és vàlid. Es mostra l\'horari actual.', 'error');
    }
  }
  try {
    omple(valida(await carrega('horari')));
  } catch (e) {
    omple({ inici: { data: araBarcelona().data, hora: '' }, horari: {} });
    missatge(e.message, 'error');
  }
}
inicia();
