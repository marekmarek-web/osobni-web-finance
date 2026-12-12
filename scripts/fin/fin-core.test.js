/* Akceptační testy společného výpočetního jádra (strategie růstu 2027, kap. 6, „Testovací příklady“).
   Spuštění: npm run test:fin  (node --test scripts/fin/fin-core.test.js) */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../assets/js/fin-core.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} ≠ ${b} (±${tol})`);
const mil = (v) => Math.round(v / 1e4) / 100; // na 0,01 mil.

test('T1 · 100 000 Kč, inflace 2,5 %, 30 let = 209 756,76 Kč', () => {
  near(F.inflate(100000, 2.5, 30), 209756.76, 0.01);
});

test('T2 · 6 % ročně na měsíc = 0,48676 %; dělení dvanácti by dalo 6,1678 %', () => {
  near(F.monthlyRate(6) * 100, 0.48676, 0.00001);
  near((Math.pow(1 + 0.06 / 12, 12) - 1) * 100, 6.1678, 0.0001);
});

test('T3 · 15 000 Kč měsíčně, 30 let, 6 %: konec měsíce 14 617 695, začátek 14 688 847', () => {
  assert.equal(Math.round(F.fvMonthly({ monthly: 15000, months: 360, annualPct: 6 })), 14617695);
  assert.equal(Math.round(F.fvMonthly({ monthly: 15000, months: 360, annualPct: 6, timing: 'begin' })), 14688847);
});

test('T4 · totéž s vkladem rostoucím o 4 % ročně = 23 113 107 Kč', () => {
  assert.equal(Math.round(F.fvMonthly({ monthly: 15000, months: 360, annualPct: 6, growthPct: 4 })), 23113107);
});

test('T5 · podíl pevných 15 000 Kč na příjmu 60 000 Kč rostoucím o 4 %', () => {
  near(F.share(15000, 60000), 25.0, 0.05);
  near(F.share(15000, F.inflate(60000, 4, 10)), 16.9, 0.05);
  near(F.share(15000, F.inflate(60000, 4, 30)), 7.7, 0.05);
});

test('T6 · nominální 6 %, inflace 2,5 % = reálně 3,4146 %', () => {
  near(F.realRate(6, 2.5), 3.4146, 0.0001);
});

test('T7 · 1 mil. Kč, 30 let, 6 % hrubého, náklad 0 / 0,2 / 1 / 1,5 / 2 %', () => {
  const exp = { 0: 5743491, 0.2: 5408691, 1: 4248463, 1.5: 3649748, 2: 3132984 };
  for (const [fee, v] of Object.entries(exp)) assert.equal(Math.round(F.fvLump(1e6, 6, +fee, 30)), v, `náklad ${fee} %`);
});

test('T8 · kapitál na 100 000 Kč měsíčně po 30 let, výplata na začátku měsíce, reálně 0–4 %', () => {
  const exp = [36.0, 31.14, 27.17, 23.9, 21.2];
  exp.forEach((v, r) => assert.equal(mil(F.capitalForRent(100000, 30, r)), v, `reálně ${r} %`));
});

test('T9 · roční renta 1,2 mil. Kč při míře čerpání 2,26 / 3 / 4 %', () => {
  assert.equal(Math.round(F.capitalForWithdrawal(1.2e6, 2.26) / 1e5) / 10, 53.1);
  assert.equal(Math.round(F.capitalForWithdrawal(1.2e6, 3) / 1e5) / 10, 40.0);
  assert.equal(Math.round(F.capitalForWithdrawal(1.2e6, 4) / 1e5) / 10, 30.0);
  assert.equal(F.capitalForWithdrawal(1.2e6, 0), null);
});

test('T11 · majetek 3 mil., vklad 30 000 Kč, cíl 24 mil.: 43,2 / 29,4 / 22,8 roku při 1 / 3 / 5 % reálně', () => {
  const r1 = (v) => Math.round(v * 10) / 10;
  assert.equal(r1(F.yearsToTarget(3e6, 30000, 24e6, 1)), 43.2);
  assert.equal(r1(F.yearsToTarget(3e6, 30000, 24e6, 3)), 29.4);
  assert.equal(r1(F.yearsToTarget(3e6, 30000, 24e6, 5)), 22.8);
  assert.equal(F.yearsToTarget(30e6, 0, 24e6, 0), 0);
  assert.equal(F.yearsToTarget(0, 0, 24e6, 0, 50), null);
});

test('T12 · úvěr 6 mil., 5,49 %, 360 měsíců: splátka 34 029,70 Kč', () => {
  near(F.annuity(6e6, 5.49, 360), 34029.70, 0.005);
  near(6e6 * 0.0549 / 12, 27450, 0.001);
});

test('T13 · totéž při nulové sazbě = 16 666,67 Kč (bez dělení nulou)', () => {
  near(F.annuity(6e6, 0, 360), 16666.67, 0.005);
  assert.equal(F.annuity(6e6, 5, 0), null);
});

test('T21 · 10 / 15 / 20 mil. Kč, 30 let, 5,49 %', () => {
  assert.equal(Math.round(F.annuity(10e6, 5.49, 360)), 56716);
  assert.equal(Math.round(F.annuity(15e6, 5.49, 360)), 85074);
  assert.equal(Math.round(F.annuity(20e6, 5.49, 360)), 113432);
});

test('T25 · 2 mil. Kč hotovosti, inflace 2,5 %, 10 let = kupní síla 1 562 397 Kč', () => {
  assert.equal(Math.round(F.deflate(2e6, 2.5, 10)), 1562397);
});

test('Cíl: měsíční vklad zpět dá cílovou částku (pmtToTarget ↔ fvMonthly)', () => {
  const p = F.pmtToTarget(1e6, 120, 3, 100000);
  near(F.fvMonthly({ initial: 100000, monthly: p, months: 120, annualPct: 3 }), 1e6, 0.01);
  near(F.pmtToTarget(120000, 12, 0, 0), 10000, 1e-9);
  assert.equal(F.pmtToTarget(1e5, 12, 3, 2e5), 0);
  assert.equal(F.pmtToTarget(1e5, 0, 3, 0), null);
});

test('Scénáře: reálný výnos po nákladu 1 % a inflaci 2,5 %', () => {
  const r = F.PARAMS.scenarios.map((s) => Math.round(F.scenarioReal(s.gross, 1, 2.5) * 100) / 100);
  assert.deepEqual(r, [1.41, 3.35, 5.28]);
});

test('Rezerva a podíly: nula nehází chybu', () => {
  assert.equal(F.reserveMonths(150000, 50000), 3);
  assert.equal(F.reserveMonths(150000, 0), null);
  assert.equal(F.share(1, 0), null);
});
