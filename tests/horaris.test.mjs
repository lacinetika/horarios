// node --test tests/horaris.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { araBarcelona, assembleesFins, properes, valida } from '../web/js/horaris.js';

const c = (hora, nom) => ({ hora, nom });
const config = valida({
  inici: { data: '2027-01-13', hora: '20:00' },
  horari: {
    dilluns: [c('18:00', 'Thai')], dimarts: [c('18:00', 'Ninjutsu')], dimecres: [c('20:00', 'Boxa')],
    dijous: [c('19:30', 'Thai')], divendres: [c('19:00', 'Lliure'), c('17:00', 'No Mixte')],
  },
});

test("l'horari publicat és vàlid", () => {
  valida(JSON.parse(readFileSync(new URL('../web/data/horari.json', import.meta.url))));
});

test('salta el cap de setmana i alterna les classes del divendres', () => {
  const llista = assembleesFins(config, '2028-01-31').map((a) => `${a.data} ${a.hora}`);
  assert.equal(llista.length, 25);
  assert.deepEqual(llista.slice(0, 4), ['2027-01-13 20:00', '2027-01-28 19:30', '2027-02-12 17:00', '2027-03-01 18:00']);
  assert.equal(llista[7], '2027-04-30 19:00');
  assert.deepEqual(llista.slice(-2), ['2028-01-03 18:00', '2028-01-18 18:00']);
});

test('comença per la classe triada encara que no sigui la primera del dia', () => {
  const llista = assembleesFins(valida({
    inici: { data: '2027-01-13', hora: '20:00' }, horari: { dimecres: [c('17:00', 'A'), c('20:00', 'B')] },
  }), '2027-02-28');
  assert.deepEqual(llista.map((a) => a.nom), ['B', 'A', 'B']);
});

test("mostra l'assemblea d'avui fins que acaba", () => {
  assert.equal(properes(config, { data: '2027-01-13', minuts: 21 * 60 + 59 }, 1)[0].data, '2027-01-13');
  assert.equal(properes(config, { data: '2027-01-13', minuts: 22 * 60 }, 1)[0].data, '2027-01-28');
});

test('fa servir l\'hora de Barcelona', () => {
  assert.deepEqual(araBarcelona(new Date('2027-06-30T22:30:00Z')), { data: '2027-07-01', minuts: 30 });
});

test('rebutja horaris incorrectes', () => {
  const inici = { data: '2027-01-13', hora: '20:00' };
  assert.throws(() => valida({ inici, horari: {} }), /almenys una classe/);
  assert.throws(() => valida({ inici, horari: { dilluns: [c('18:00', 'Thai')] } }), /cau en dimecres/);
  assert.throws(() => valida({ inici, horari: { dimecres: [c('20:00', '')] } }), /Falta el nom/);
  assert.throws(() => valida({ inici, horari: { dimecres: [c('20:00', 'A'), c('20:00', 'B')] } }), /mateixa hora/);
});
