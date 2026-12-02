/* Kontrolní případy kalkulačky NZÚ (docs/nzu/05-kalkulacka.md, kap. 8).
   Spuštění: npm run test:nzu  (node --test scripts/nzu/nzu-calc.test.js) */
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../assets/js/nzu-calc.js');

const R = 5.79;
const r = Math.round;
const kody = (o) => o.zpravy.map((z) => z.kod);
const DUM_A = { stena: 160, strop: 80, okna: 28, zemina: 70, zdroj: 'tc-vzduch-voda', fve: { kwp: 5, kwh: 5 } };

test('1 · rychle 1 000 000 Kč, 15 let', () => {
  const o = C.nzuCalc({ rezim: 'rychle', castka: 1000000, doba: 15, sazbaRef: R });
  assert.equal(r(o.splatka), 5556);
  assert.equal(r(o.splatkaBezna), 8326);
  assert.equal(r(o.urokyStat), 498596);
});

test('2 · rychle 300 000 Kč, 10 let', () => {
  const o = C.nzuCalc({ rezim: 'rychle', castka: 300000, doba: 10, sazbaRef: R });
  assert.equal(r(o.splatka), 2500);
  assert.equal(r(o.splatkaBezna), 3299);
  assert.equal(r(o.urokyStat), 95888);
});

test('3 · přesně 500 000 Kč = nejvýš 10 let', () => {
  const o = C.nzuCalc({ rezim: 'rychle', castka: 500000, sazbaRef: R });
  assert.equal(o.maxDoba, 10);
  assert.equal(o.doba, 10);
  assert.equal(C.nzuCalc({ rezim: 'rychle', castka: 500000, doba: 15, sazbaRef: R }).doba, 10);
});

test('4 · 510 000 Kč = nejvýš 15 let', () => {
  const o = C.nzuCalc({ rezim: 'rychle', castka: 510000, sazbaRef: R });
  assert.equal(o.maxDoba, 15);
  assert.equal(o.doba, 15);
});

test('5 · komplexní dům A: strop 1 956 000, 15 let 10 867, 25 let 6 520, úroky 975 254', () => {
  const o = C.nzuCalc({ rezim: 'dum', komplexni: true, opatreni: DUM_A, doba: 15, sazbaRef: R });
  assert.equal(o.stropOpatreni, 1956000);
  assert.equal(o.uver, 1956000);
  assert.equal(r(o.splatka), 10867);
  assert.equal(r(o.urokyStat), 975254);
  assert.equal(r(o.splatkaBezna), 16285);
  const o25 = C.nzuCalc({ rezim: 'dum', komplexni: true, nizsiPrijemZastava: true, opatreni: DUM_A, doba: 25, sazbaRef: R });
  assert.equal(o25.maxDoba, 25);
  assert.equal(r(o25.splatka), 6520);
  assert.ok(kody(o25).includes('dvacetPetOverit'));
  // bez zaškrtnutí nižšího příjmu a zástavy zůstává 15 let
  assert.equal(C.nzuCalc({ rezim: 'dum', komplexni: true, opatreni: DUM_A, doba: 25, sazbaRef: R }).doba, 15);
});

test('6 · dílčí: TČ vzduch–voda + FVE 8+8', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { zdroj: 'tc-vzduch-voda', fve: { kwp: 8, kwh: 8 } }, doba: 15, sazbaRef: R });
  assert.equal(o.uver, 670000);
  assert.equal(r(o.splatka), 3722);
  assert.equal(r(o.urokyStat), 334060);
});

test('7 · dílčí: TČ země–voda + FVE 10+10 → 750 000 + nabídka celkové renovace', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { zdroj: 'tc-zeme-voda', fve: { kwp: 10, kwh: 10 } }, sazbaRef: R });
  assert.equal(o.stropOpatreni, 800000);
  assert.equal(o.uver, 750000);
  assert.equal(o.omezenoProgramem, true);
  assert.equal(o.navrhKomplexni, true);
  assert.ok(kody(o).includes('stropProgramu'));
});

test('8 · FVE 15 kWp + 15 kWh → 400 000', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { fve: { kwp: 15, kwh: 15 } }, sazbaRef: R });
  assert.equal(o.fve.soucet, 600000);
  assert.equal(o.fve.strop, 400000);
  assert.equal(o.uver, 400000);
});

test('9 · FVE 5 kWp + 3 kWh → baterie dorovnána na 5 kWh', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { fve: { kwp: 5, kwh: 3 } }, sazbaRef: R });
  assert.equal(o.fve.kwh, 5);
  assert.equal(o.fve.dorovnano, true);
  assert.equal(o.fve.strop, 200000);
  assert.ok(kody(o).includes('baterie'));
});

test('10 · komplexní se součtem 2 400 000 → 2 000 000 + hláška o stropu', () => {
  const op = { stena: 200, okna: 50, zemina: 60, zdroj: 'tc-zeme-voda', fve: { kwp: 10, kwh: 10 } };
  const o = C.nzuCalc({ rezim: 'dum', komplexni: true, opatreni: op, sazbaRef: R });
  assert.equal(o.stropOpatreni, 2400000);
  assert.equal(o.uver, 2000000);
  const z = o.zpravy.find((x) => x.kod === 'stropProgramu');
  assert.ok(z);
  assert.match(z.text.replace(/ /g, ' '), /Součet stropů je 2 400 000 Kč, program ale půjčí nejvýš 2 000 000 Kč\./);
});

test('11 · okna 5 m² samotná → 60 000, pod minimem', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { okna: 5 }, sazbaRef: R });
  assert.equal(o.stropOpatreni, 60000);
  assert.equal(o.podMinimem, true);
  assert.equal(o.splatka, 0);
  assert.ok(kody(o).includes('podMinimem'));
});

test('12 · strop 1 956 000, cena realizace 1 500 000 → úvěr 1 500 000', () => {
  const o = C.nzuCalc({ rezim: 'dum', komplexni: true, opatreni: DUM_A, cenaRealizace: 1500000, sazbaRef: R });
  assert.equal(o.uver, 1500000);
  assert.equal(o.omezenoCenou, true);
  assert.equal(o.dofinancovani, 0);
});

test('13 · cena realizace 2 376 000 → dofinancování 420 000, splátka 3 497', () => {
  const inp = { rezim: 'dum', komplexni: true, opatreni: DUM_A, cenaRealizace: 2376000, doba: 15, sazbaRef: R, prijem: 62000, splatky: 9500, energieRocne: 90000, usporaProcent: 40 };
  const o = C.nzuCalc(inp);
  assert.equal(o.uver, 1956000);
  assert.equal(o.dofinancovani, 420000);
  assert.equal(r(o.splatkaDofin), 3497);
  assert.equal(r(o.celkemMesicne), 14364);
  assert.equal(o.unesu.procent, 38);
  assert.equal(o.unesu.kat, 'hrana');
  // shrnutí do poptávky (05, kap. 6)
  assert.equal(C.shrnuti(inp, o), [
    'NZÚ kalkulačka (v1.1 pokynů)',
    'Rozsah: celková renovace',
    'Opatření: fasáda 160 m², strop 80 m², okna 28 m², podlaha 70 m², TČ vzduch–voda, FVE 5 kWp + 5 kWh',
    'Strop úvěru: 1 956 000 Kč',
    'Doba: 15 let · splátka 10 867 Kč',
    'Úroky hrazené státem: 975 254 Kč (srovnání 5,79 %)',
    'Cena realizace podle klienta: 2 376 000 Kč · dofinancovat 420 000 Kč',
    'Příjem domácnosti: 62 000 Kč · stávající splátky 9 500 Kč · podíl splátek 38 %',
    'Energie: 90 000 Kč ročně, odhad úspory 40 %',
  ].join('\n'));
  assert.ok(!C.shrnuti(inp, o, false).includes('Příjem'));
});

test('14 · zelená střecha 100 m² → 150 000', () => {
  const o = C.nzuCalc({ rezim: 'dum', opatreni: { zelenaStrecha: 100 }, sazbaRef: R });
  assert.equal(o.zelenaStrecha.soucet, 200000);
  assert.equal(o.zelenaStrecha.strop, 150000);
  assert.equal(o.uver, 150000);
});

test('doplňky: statické hodnoty a přepis HTML', () => {
  const v = C.staticValues(5.79);
  const nb = (s) => s.replace(/ /g, ' ');
  assert.equal(nb(v['q.splatka']), '5 556 Kč');
  assert.equal(nb(v['q.stat']), '498 596 Kč');
  assert.equal(nb(v['A.stat']), '975 254 Kč');
  assert.equal(nb(v['q.rozdil']), '2 770 Kč');
  const { html, missing } = C.applyStatic('<div data-nzu-ref data-ref="4"><b data-nzu="q.stat">x</b><i data-nzu-w="q.wJ" style="width:1%"></i></div>', 5.79);
  assert.deepEqual(missing, []);
  assert.match(html, /data-ref="5.79"/);
  assert.match(nb(html), /<b data-nzu="q.stat">498 596 Kč<\/b>/);
  assert.match(html, /style="width:66\.73%;"/);
  // odhad ploch: 120 m² ve dvou podlažích
  const e = C.odhadPloch(120, 2);
  assert.equal(e.strop, 60);
  assert.equal(e.stena, r(4 * Math.sqrt(60) * 2.8 * 2 * 0.85));
  // plynový kotel: strop 0 a věta
  const g = C.nzuCalc({ rezim: 'dum', opatreni: { zdroj: 'plyn' }, sazbaRef: R });
  assert.equal(g.stropOpatreni, 0);
  assert.ok(kody(g).includes('plyn'));
  // malá částka 120 000 Kč
  assert.ok(kody(C.nzuCalc({ rezim: 'rychle', castka: 120000, sazbaRef: R })).includes('malaCastka'));
});

test('stránky: FAQPage odpovídá viditelným otázkám a JSON-LD jde načíst', async () => {
  const fs = require('node:fs');
  const F = await import('./faq-schema.mjs');
  for (const p of F.PAGES) {
    const html = fs.readFileSync(require('node:path').join(__dirname, '../..', p), 'utf8');
    const vis = F.visibleFaq(html);
    assert.ok(vis.length >= 5, p);
    assert.deepEqual(F.schemaFaq(html), vis, p);
  }
});

test('denní skript sazeb: jiná sazba přepočítá čísla na stránce NZÚ', async () => {
  const fs = require('node:fs'), path = require('node:path');
  const R = await import('../rates/apply-to-html.mjs');
  const root = path.join(__dirname, '../..');
  assert.equal(R.mortgageRef(fs.readFileSync(path.join(root, 'hypotecnikalkulacka/index.html'), 'utf8')) > 0, true);
  const page = fs.readFileSync(path.join(root, R.NZU_PAGES[0]), 'utf8');
  assert.equal(R.applyNzu(page, 5.79), page, 'stránka je zapsaná pro aktuální sazbu');
  const nb = (s) => s.replace(/ /g, ' ');
  const changed = nb(R.applyNzu(page, 5));
  assert.match(changed, /data-ref="5"/);
  assert.match(changed, /<b data-m="stat" data-nzu="q.stat">423 429 Kč<\/b>/);
});

/* --- Skladačka „Váš dům“ --- */
test('15 · rychlé starty dávají modelové domy A, B, C', () => {
  const P = C.PRESETY;
  const a = C.nzuCalc({ rezim: 'dum', komplexni: P.babicka.komplexni, opatreni: P.babicka.opatreni, sazbaRef: R });
  assert.equal(a.uver, 1956000); assert.equal(a.doba, 15); assert.equal(r(a.splatka), 10867);
  const b = C.nzuCalc({ rezim: 'dum', komplexni: P.cerpadlo.komplexni, opatreni: P.cerpadlo.opatreni, sazbaRef: R });
  assert.equal(b.uver, 670000); assert.equal(b.doba, 15); assert.equal(r(b.splatka), 3722);
  const c = C.nzuCalc({ rezim: 'dum', komplexni: P.okna.komplexni, opatreni: P.okna.opatreni, sazbaRef: R });
  assert.equal(c.uver, 300000); assert.equal(c.maxDoba, 10); assert.equal(r(c.splatka), 2500);
  assert.equal(C.vypadaKomplexne(P.babicka.opatreni), true);
  assert.equal(C.vypadaKomplexne(P.cerpadlo.opatreni), false);
});

test('16 · rok dokončení: zateplení před 1. 7. 2013, zdroje před 1. 1. 2023', () => {
  assert.deepEqual(C.povolenoPodleRoku('1980-2012'), { zatepleni: true, zdroje: true, nic: false });
  assert.deepEqual(C.povolenoPodleRoku('2013-2022'), { zatepleni: false, zdroje: true, nic: false });
  assert.deepEqual(C.povolenoPodleRoku('2023+'), { zatepleni: false, zdroje: false, nic: true });
  assert.deepEqual(C.povolenoPodleRoku(null), { zatepleni: true, zdroje: true, nic: false });
  const op = C.PRESETY.babicka.opatreni;
  const m = C.omezitPodleDomu(op, { rok: '2013-2022' });
  assert.deepEqual(Object.keys(m.opatreni).sort(), ['fve', 'zdroj']);
  assert.deepEqual(m.vyrazeno.sort(), ['okna', 'stena', 'strop', 'zemina']);
  assert.equal(C.nzuCalc({ rezim: 'dum', opatreni: m.opatreni, sazbaRef: R }).uver, 550000);
  assert.deepEqual(Object.keys(C.omezitPodleDomu(op, { rok: '2023+' }).opatreni), []);
  assert.equal(C.duvodVypnuti('stena', { rok: '2013-2022' }).text, C.TEXT.zatepleniRok);
  assert.equal(C.duvodVypnuti('fve', { rok: '2023+' }).text, C.TEXT.zdrojeRok);
  assert.equal(C.duvodVypnuti('fve', { rok: '2013-2022' }), null);
});

test('17 · hotové věci a žaluzie bez oken', () => {
  const dum = { hotovo: ['okna', 'strecha', 'tc'] };
  assert.equal(C.duvodVypnuti('okna', dum).kod, 'hotovo');
  assert.equal(C.duvodVypnuti('strop', dum).kod, 'hotovo');
  assert.equal(C.duvodVypnuti('zdroj', dum).kod, 'hotovo');
  assert.equal(C.duvodVypnuti('stena', dum), null);
  const m = C.omezitPodleDomu({ okna: 20, stineni: 10, zdroj: 'tc-vzduch-voda', voda: true }, dum);
  assert.deepEqual(m.opatreni, { voda: true });
  assert.deepEqual(m.vyrazeno.sort(), ['okna', 'stineni', 'zdroj']);
  assert.deepEqual(C.omezitPodleDomu({ stena: 50, stineni: 10 }, {}).opatreni, { stena: 50, stineni: 10 });
});

test('18 · odhad domu a shrnutí s domem', () => {
  const e = C.odhadDomu(120, 2), p = C.odhadPloch(120, 2);
  assert.equal(e.stena, p.stena); assert.equal(e.okna, p.okna); assert.equal(e.strop, 60); assert.equal(e.zemina, 60);
  assert.equal(e.strecha, 78); assert.equal(e.stineni, r(p.okna * 0.6));
  const inp = { rezim: 'dum', opatreni: { okna: 25 }, sazbaRef: R, dum: { plocha: 120, podlazi: 2, rok: '1946-1979', topeni: 'uhli', hotovo: ['fve', 'tc'] } };
  const s = C.shrnuti(inp, C.nzuCalc(inp)).split('\n');
  assert.equal(s[2], 'Dům: 120 m², patrový (2 podlaží), dokončen 1946–1979, topí uhlí, hotové: fotovoltaika, tepelné čerpadlo');
  assert.equal(s[3], 'Opatření: okna 25 m²');
  // bez domu zůstává shrnutí beze změny
  assert.ok(!C.shrnuti({ rezim: 'dum', opatreni: { okna: 25 }, sazbaRef: R }, C.nzuCalc({ rezim: 'dum', opatreni: { okna: 25 }, sazbaRef: R })).includes('Dům:'));
  assert.equal(C.popisDomu({ plocha: 90, podlazi: 1 }), 'Dům: 90 m², přízemní, hotové: nic');
});
