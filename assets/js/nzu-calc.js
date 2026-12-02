/* Nová zelená úsporám: výpočet stropu úvěru, splátky a úroků, které platí stát.
   Čistá funkce bez DOM. Běží v prohlížeči (window.NZU_CALC) i v Node (require).
   Konstanty jsou jen tady. Při změně závazných pokynů se mění jen objekt NZU níže. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NZU_CALC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const NZU = {
    verze: 'Závazné pokyny NZÚ RD, v1.1, platné od 24. 6. 2026',
    verzeKratce: 'v1.1 pokynů',
    minUver: 100000,
    maxDilci: 750000,
    maxKomplexni: 2000000,
    m2: { stena: 3500, strecha: 3500, strop: 2000, zemina: 5000, okna: 12000, stineni: 3000 },
    zdroj: {
      'kotel-bio': 200000, 'kotel-bio-plus': 300000, 'kamna': 100000, 'kamna-aku': 200000,
      'tc-vzduch-vzduch': 200000, 'tc-vzduch-voda': 350000, 'tc-zeme-voda': 400000, 'czt': 100000,
    },
    voda: 100000,
    fve: { kwp: 25000, kwh: 15000, max: 400000, minKwp: 3 },
    vzt: 200000,
    odpadniVoda: 100000,
    zelenaStrecha: { m2: 2000, max: 150000 },
    destovka: 100000,
    sedaVoda: 150000,
    doba: { do500: 10, nad500: 15, zajistenyKomplexni: 25, min: 3 },
    // Čl. 2.3 k): do 500 000 Kč včetně 10 let, nad 500 000 Kč 15 let.
    hranice: 500000,
    // Ne každá spořitelna půjčuje malé částky (ČSOB Stavební spořitelna od 150 000 Kč).
    malaCastka: 150000,
    dobaDofin: 15,
  };

  const ZDROJ_NAZEV = {
    'kotel-bio': 'kotel na biomasu', 'kotel-bio-plus': 'kotel na biomasu se zásobníkem pelet', 'kamna': 'kamna na biomasu',
    'kamna-aku': 'akumulační kamna', 'tc-vzduch-vzduch': 'TČ vzduch–vzduch', 'tc-vzduch-voda': 'TČ vzduch–voda',
    'tc-zeme-voda': 'TČ země–voda', 'czt': 'napojení na teplárnu', 'plyn': 'plynový kotel',
  };
  const M2_NAZEV = { stena: 'fasáda', strecha: 'střecha', strop: 'strop', zemina: 'podlaha', okna: 'okna', stineni: 'žaluzie' };
  const M2_DLOUHY = { stena: 'Fasáda', strecha: 'Střecha', strop: 'Strop pod půdou', zemina: 'Podlaha na terénu', okna: 'Okna a dveře', stineni: 'Venkovní žaluzie, rolety' };

  const TEXT = {
    podMinimem: 'Program půjčuje od 100 000 Kč. Přidejte další opatření, nebo se podívejte na běžný úvěr.',
    baterie: 'Baterie je povinná, nejméně tolik kWh, kolik je kWp.',
    plyn: 'Na plynový kotel program nepůjčuje.',
    svepomoc: 'Úvěr pokryje jen materiál na fakturu, ne vaši práci.',
    malaCastka: 'Ne každá spořitelna půjčuje takhle malou částku.',
    dvacetPetOverit: 'Tuhle variantu musím u spořitelny ověřit.',
    dvacetPetKdo: 'Platí pro domácnosti s nižším příjmem a se zástavou domu. Ověřím, jestli se to týká vás.',
    pamatka: 'Pro památkově chráněné domy platí jiné stropy, zavolejte.',
    navrhKomplexni: 'Vypadá to na celkovou renovaci',
    jenSKombinaci: 'Zelená střecha, dešťová a šedá voda: jen spolu se zateplením nebo zdrojem energie.',
    unesuDovetek: 'Je to hrubé vodítko, ne posouzení banky.',
    uspora: 'Skutečnou úsporu spočítá energetický specialista. Tohle je váš odhad, ne slib.',
    zatepleniRok: 'Zateplení, okna a žaluzie program uzná jen u domů dokončených před 1.\u00a07.\u00a02013.',
    zdrojeRok: 'Topení, fotovoltaiku, ohřev vody a větrání program uzná jen u domů dokončených před 1.\u00a01.\u00a02023.',
    novyDum: 'Tenhle program je pro starší domy. Zateplení jde u domů dokončených před 1.\u00a07.\u00a02013, zdroje energie před 1.\u00a01.\u00a02023.',
    uhli: 'U celkové renovace musí kotel na uhlí pryč.',
    hotovo: 'Máte hotové.',
    stineniBez: 'Jen spolu s okny nebo fasádou.',
  };

  /* --- Skladačka „Váš dům“: rok dokončení, topení, co už je hotové, rychlé starty ---
     Rok dokončení (pokyny): zateplení (oblast A) jen u domů dokončených před 1. 7. 2013,
     zdroje energie (oblast C) jen u domů dokončených před 1. 1. 2023. */
  const ROKY = [
    { id: 'do1945', nazev: 'do 1945', zatepleni: true, zdroje: true },
    { id: '1946-1979', nazev: '1946–1979', zatepleni: true, zdroje: true },
    { id: '1980-2012', nazev: '1980–2012', zatepleni: true, zdroje: true },
    { id: '2013-2022', nazev: '2013–2022', zatepleni: false, zdroje: true },
    { id: '2023+', nazev: '2023 a novější', zatepleni: false, zdroje: false },
  ];
  const TOPENI = { uhli: 'uhlí', plyn: 'plyn', elektrina: 'elektřina', drevo: 'dřevo nebo pelety', tc: 'tepelné čerpadlo' };
  const HOTOVO = { okna: 'nová okna', fasada: 'zateplená fasáda', strecha: 'zateplená střecha nebo strop', fve: 'fotovoltaika', tc: 'tepelné čerpadlo' };
  /** Která opatření „hotová věc“ vylučuje z nabídky. */
  const HOTOVO_VYLUCUJE = { okna: ['okna'], fasada: ['stena'], strecha: ['strecha', 'strop'], fve: ['fve'], tc: ['zdroj'] };
  /** Oblast programu podle opatření: A zateplení, C zdroje energie, D voda a zelená střecha. */
  const OBLAST = {
    stena: 'A', strecha: 'A', strop: 'A', zemina: 'A', okna: 'A', stineni: 'A',
    zdroj: 'C', voda: 'C', fve: 'C', vzt: 'C', odpadniVoda: 'C',
    zelenaStrecha: 'D', destovka: 'D', sedaVoda: 'D',
  };
  /** Tři modelové domy ze stránky (karty A, B, C) jako rychlé starty. */
  const PRESETY = {
    babicka: { nazev: 'Dům po babičce', rok: '1946-1979', komplexni: true, opatreni: { stena: 160, strop: 80, okna: 28, zemina: 70, zdroj: 'tc-vzduch-voda', fve: { kwp: 5, kwh: 5 } } },
    cerpadlo: { nazev: 'Čerpadlo a panely', rok: '1980-2012', komplexni: false, opatreni: { zdroj: 'tc-vzduch-voda', fve: { kwp: 8, kwh: 8 } } },
    okna: { nazev: 'Jen okna', rok: null, komplexni: false, opatreni: { okna: 25 } },
  };

  const rokInfo = (rok) => ROKY.find((r) => r.id === rok) || null;
  /** Co program u domu z daného období uzná. Bez zadaného roku se nic nevylučuje. */
  function povolenoPodleRoku(rok) {
    const r = rokInfo(rok);
    return r ? { zatepleni: r.zatepleni, zdroje: r.zdroje, nic: !r.zatepleni && !r.zdroje } : { zatepleni: true, zdroje: true, nic: false };
  }
  /** Proč je opatření vypnuté (rok, hotová věc, žaluzie bez oken a fasády), nebo null. */
  function duvodVypnuti(id, dum, op) {
    dum = dum || {};
    const p = povolenoPodleRoku(dum.rok);
    if (OBLAST[id] === 'A' && !p.zatepleni) return { kod: 'rok', text: TEXT.zatepleniRok };
    if (OBLAST[id] === 'C' && !p.zdroje) return { kod: 'rok', text: TEXT.zdrojeRok };
    if (OBLAST[id] === 'D' && p.nic) return { kod: 'rok', text: TEXT.novyDum };
    const hot = dum.hotovo || [];
    if (hot.some((h) => (HOTOVO_VYLUCUJE[h] || []).includes(id))) return { kod: 'hotovo', text: TEXT.hotovo };
    if (id === 'stineni' && op && !(pos(op.okna) > 0 || pos(op.stena) > 0)) return { kod: 'stineni', text: TEXT.stineniBez };
    return null;
  }
  /** Vrátí kopii opatření bez toho, co u domu nejde (rok dokončení, hotové věci). */
  function omezitPodleDomu(op, dum) {
    const out = {}, vyrazeno = [];
    Object.keys(op || {}).forEach((k) => {
      if (!OBLAST[k]) { out[k] = op[k]; return; }
      if (duvodVypnuti(k, dum, null)) vyrazeno.push(k); else out[k] = op[k];
    });
    if (out.stineni && duvodVypnuti('stineni', null, out)) { delete out.stineni; vyrazeno.push('stineni'); }
    return { opatreni: out, vyrazeno };
  }
  /** Fasáda, okna a střecha nebo strop: vypadá to na celkovou renovaci (stejně jako v nzuCalc). */
  function vypadaKomplexne(op) {
    op = op || {};
    return pos(op.stena) > 0 && pos(op.okna) > 0 && (pos(op.strecha) > 0 || pos(op.strop) > 0);
  }
  /** Odhad ploch pro skladačku: odhadPloch + střecha (sklon kolem 40°, půdorys × 1,3) a žaluzie (60 % oken). */
  function odhadDomu(podlahovaPlocha, podlazi) {
    const e = odhadPloch(podlahovaPlocha, podlazi);
    return Object.assign({}, e, { strecha: Math.round(e.strop * 1.3), stineni: Math.round(e.okna * 0.6) });
  }
  /** Řádek o domě do shrnutí, nebo ''. */
  function popisDomu(dum) {
    if (!dum) return '';
    const c = [];
    if (pos(dum.plocha) > 0) c.push(fmt(pos(dum.plocha)) + nbsp + 'm²');
    if (pos(dum.podlazi) > 0) c.push(dum.podlazi === 1 ? 'přízemní' : 'patrový (' + dum.podlazi + ' podlaží)');
    const r = rokInfo(dum.rok); if (r) c.push('dokončen ' + r.nazev);
    if (TOPENI[dum.topeni]) c.push('topí ' + TOPENI[dum.topeni]);
    const h = (dum.hotovo || []).map((k) => HOTOVO[k]).filter(Boolean);
    c.push('hotové: ' + (h.length ? h.join(', ') : 'nic'));
    return ('Dům: ' + c.join(', ')).replace(/\u00a0/g, ' ');
  }

  /* --- Pomocné --- */
  const num = (v) => { const n = typeof v === 'string' ? Number(v.replace(/\s/g, '').replace(',', '.')) : Number(v); return Number.isFinite(n) ? n : 0; };
  const pos = (v) => Math.max(0, num(v));
  const nbsp = ' ';
  const fmt = (v) => String(Math.round(v)).replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, nbsp);
  const kc = (v) => fmt(v) + nbsp + 'Kč';
  const pct = (v, d = 2) => v.toFixed(d).replace('.', ',') + nbsp + '%';
  const let_ = (n) => (n === 1 ? 'rok' : n >= 2 && n <= 4 ? 'roky' : 'let');

  /** Anuitní měsíční splátka, měsíční úročení (stejně jako mortgage-engine). */
  function anuita(P, sazbaPct, roky) {
    const n = Math.round(roky * 12);
    if (!(P > 0) || !(n > 0)) return 0;
    const i = sazbaPct / 100 / 12;
    if (!(i > 0)) return P / n;
    return (P * i) / (1 - Math.pow(1 + i, -n));
  }

  function maxDobaPro(uver, moznost25) {
    if (moznost25) return NZU.doba.zajistenyKomplexni;
    return uver <= NZU.hranice ? NZU.doba.do500 : NZU.doba.nad500;
  }

  /** Hrubý odhad ploch z velikosti domu (05, kap. 3). Jen orientačně. */
  function odhadPloch(podlahovaPlocha, podlazi) {
    const pl = pos(podlahovaPlocha), pd = Math.max(1, Math.round(pos(podlazi)) || 1);
    const pudorys = pl / pd;
    const obvod = 4 * Math.sqrt(pudorys);
    const plast = obvod * 2.8 * pd;
    return { stena: Math.round(plast * 0.85), okna: Math.round(plast * 0.15), strop: Math.round(pudorys), zemina: Math.round(pudorys) };
  }

  /** Položky opatření se stropy. */
  function polozky(op, zpravy) {
    op = op || {};
    const out = [];
    const sv = op.svepomoc || {};
    let svepomocUkazano = false;
    ['stena', 'strecha', 'strop', 'okna', 'zemina'].forEach((k) => {
      const m = pos(op[k]);
      if (m > 0) {
        out.push({ id: k, nazev: M2_DLOUHY[k], kratce: M2_NAZEV[k] + ' ' + fmt(m) + nbsp + 'm²', vypocet: fmt(m) + nbsp + 'm² × ' + fmt(NZU.m2[k]), strop: m * NZU.m2[k] });
        if (sv[k] && k !== 'okna' && !svepomocUkazano) { zpravy.push({ kod: 'svepomoc', text: TEXT.svepomoc }); svepomocUkazano = true; }
      }
    });
    const st = pos(op.stineni);
    if (st > 0 && (pos(op.okna) > 0 || pos(op.stena) > 0)) {
      out.push({ id: 'stineni', nazev: M2_DLOUHY.stineni, kratce: 'žaluzie ' + fmt(st) + nbsp + 'm²', vypocet: fmt(st) + nbsp + 'm² × ' + fmt(NZU.m2.stineni), strop: st * NZU.m2.stineni });
    }
    if (op.zdroj) {
      if (op.zdroj === 'plyn') {
        zpravy.push({ kod: 'plyn', text: TEXT.plyn });
        out.push({ id: 'zdroj', nazev: 'Plynový kotel', kratce: 'plynový kotel (program nepůjčuje)', vypocet: '', strop: 0 });
      } else if (NZU.zdroj[op.zdroj] != null) {
        const n = ZDROJ_NAZEV[op.zdroj];
        out.push({ id: 'zdroj', nazev: n.charAt(0).toUpperCase() + n.slice(1), kratce: n, vypocet: '', strop: NZU.zdroj[op.zdroj] });
      }
    }
    if (op.voda) out.push({ id: 'voda', nazev: 'Ohřev vody', kratce: 'ohřev vody', vypocet: '', strop: NZU.voda });
    let fve = null;
    if (op.fve && pos(op.fve.kwp) > 0) {
      const kwp = Math.max(NZU.fve.minKwp, pos(op.fve.kwp));
      let kwh = pos(op.fve.kwh);
      const dorovnano = kwh < kwp;
      if (dorovnano) { kwh = kwp; zpravy.push({ kod: 'baterie', text: TEXT.baterie }); }
      const soucet = kwp * NZU.fve.kwp + kwh * NZU.fve.kwh;
      const strop = Math.min(soucet, NZU.fve.max);
      const d = (v) => String(v).replace('.', ',');
      fve = { kwp, kwh, dorovnano, soucet, strop, omezeno: soucet > NZU.fve.max };
      out.push({ id: 'fve', nazev: 'Fotovoltaika ' + d(kwp) + nbsp + 'kWp + baterie ' + d(kwh) + nbsp + 'kWh', kratce: 'FVE ' + d(kwp) + nbsp + 'kWp + ' + d(kwh) + nbsp + 'kWh', vypocet: fmt(kwp * NZU.fve.kwp) + ' + ' + fmt(kwh * NZU.fve.kwh) + (fve.omezeno ? ', nejvýš ' + fmt(NZU.fve.max) : ''), strop });
    }
    if (op.vzt) out.push({ id: 'vzt', nazev: 'Větrání s rekuperací', kratce: 'rekuperace', vypocet: '', strop: NZU.vzt });
    if (op.odpadniVoda) out.push({ id: 'odpadniVoda', nazev: 'Teplo z odpadní vody', kratce: 'teplo z odpadní vody', vypocet: '', strop: NZU.odpadniVoda });
    let zs = null;
    const zm = pos(op.zelenaStrecha);
    if (zm > 0) {
      const soucet = zm * NZU.zelenaStrecha.m2;
      zs = { soucet, strop: Math.min(soucet, NZU.zelenaStrecha.max), omezeno: soucet > NZU.zelenaStrecha.max };
      out.push({ id: 'zelenaStrecha', nazev: 'Zelená střecha', kratce: 'zelená střecha ' + fmt(zm) + nbsp + 'm²', vypocet: fmt(zm) + nbsp + 'm² × ' + fmt(NZU.zelenaStrecha.m2) + (zs.omezeno ? ', nejvýš ' + fmt(NZU.zelenaStrecha.max) : ''), strop: zs.strop });
    }
    if (op.destovka) out.push({ id: 'destovka', nazev: 'Dešťová voda', kratce: 'dešťová voda', vypocet: '', strop: NZU.destovka });
    if (op.sedaVoda) out.push({ id: 'sedaVoda', nazev: 'Šedá voda', kratce: 'šedá voda', vypocet: '', strop: NZU.sedaVoda });
    const maD = out.some((p) => ['zelenaStrecha', 'destovka', 'sedaVoda'].includes(p.id));
    const maAC = out.some((p) => !['zelenaStrecha', 'destovka', 'sedaVoda'].includes(p.id) && p.strop > 0);
    if (maD && !maAC) zpravy.push({ kod: 'jenSKombinaci', text: TEXT.jenSKombinaci });
    return { polozky: out, fve, zelenaStrecha: zs };
  }

  function unesu(celkemMesicne, prijem, splatky) {
    const p = pos(prijem);
    if (!(p > 0)) return null;
    const podil = ((celkemMesicne + pos(splatky)) / p) * 100;
    const x = Math.round(podil);
    const kat = podil <= 35 ? 'ok' : podil <= 50 ? 'hrana' : 'ne';
    const text = kat === 'ok'
      ? `Splátky by braly asi ${x} % příjmu. To banky obvykle berou. Ověřím to přesně.`
      : kat === 'hrana'
        ? `Splátky by braly asi ${x} % příjmu. Je to na hraně, záleží na bance a počtu lidí v domácnosti. Stojí za to to probrat.`
        : `Splátky by braly asi ${x} % příjmu. Takhle to většina bank neschválí. Pomůže delší doba, spolužadatel nebo menší rozsah. Zavolejte, projdeme možnosti.`;
    return { podil, procent: x, kat, text, dovetek: TEXT.unesuDovetek };
  }

  /**
   * Hlavní výpočet.
   * input: { rezim: 'rychle'|'dum', castka, doba, sazbaRef,
   *          opatreni: { stena, strecha, strop, zemina, okna, stineni (m²), zdroj, voda, fve:{kwp,kwh}, vzt, odpadniVoda,
   *                      zelenaStrecha (m²), destovka, sedaVoda, svepomoc:{stena:true…} },
   *          komplexni, nizsiPrijemZastava, pamatka, cenaRealizace, dobaDofin, energieRocne, usporaProcent, prijem, splatky }
   */
  function nzuCalc(input) {
    input = input || {};
    const rezim = input.rezim === 'dum' ? 'dum' : 'rychle';
    const sazbaRef = num(input.sazbaRef);
    const zpravy = [];
    let pol = [], fve = null, zelena = null, stropOpatreni, stropProgramu, komplexni = false, navrhKomplexni = false;

    if (rezim === 'rychle') {
      stropOpatreni = Math.min(Math.max(pos(input.castka), 0), NZU.maxKomplexni);
      stropProgramu = NZU.maxKomplexni;
    } else {
      const r = polozky(input.opatreni, zpravy);
      pol = r.polozky; fve = r.fve; zelena = r.zelenaStrecha;
      stropOpatreni = pol.reduce((a, p) => a + p.strop, 0);
      komplexni = !!input.komplexni;
      stropProgramu = komplexni ? NZU.maxKomplexni : NZU.maxDilci;
      const op = input.opatreni || {};
      const vypadaKomplexne = pos(op.stena) > 0 && pos(op.okna) > 0 && (pos(op.strecha) > 0 || pos(op.strop) > 0);
      navrhKomplexni = !komplexni && (vypadaKomplexne || stropOpatreni > NZU.maxDilci);
      if (input.pamatka) zpravy.push({ kod: 'pamatka', text: TEXT.pamatka });
    }

    const cena = pos(input.cenaRealizace);
    const limity = [stropOpatreni, stropProgramu];
    if (cena > 0) limity.push(cena);
    const uver = Math.floor(Math.min(...limity) / 1000) * 1000;
    const omezenoProgramem = stropOpatreni > stropProgramu;
    const omezenoCenou = cena > 0 && cena < Math.min(stropOpatreni, stropProgramu);
    if (rezim === 'dum' && omezenoProgramem) zpravy.push({ kod: 'stropProgramu', text: `Součet stropů je ${kc(stropOpatreni)}, program ale půjčí nejvýš ${kc(stropProgramu)}.` });

    const podMinimem = uver < NZU.minUver;
    if (podMinimem) zpravy.push({ kod: 'podMinimem', text: TEXT.podMinimem });
    const malaCastka = !podMinimem && uver < NZU.malaCastka;
    if (malaCastka) zpravy.push({ kod: 'malaCastka', text: TEXT.malaCastka });

    const moznost25 = rezim === 'dum' && komplexni && !!input.nizsiPrijemZastava;
    const maxDoba = maxDobaPro(uver, moznost25);
    let doba = input.doba == null || input.doba === '' ? maxDoba : Math.round(num(input.doba));
    doba = Math.min(maxDoba, Math.max(NZU.doba.min, doba));
    if (moznost25) { zpravy.push({ kod: 'dvacetPetKdo', text: TEXT.dvacetPetKdo }); if (doba > NZU.doba.nad500) zpravy.push({ kod: 'dvacetPetOverit', text: TEXT.dvacetPetOverit }); }

    const out = {
      verze: NZU.verze, rezim, sazbaRef, polozky: pol, fve, zelenaStrecha: zelena, komplexni, navrhKomplexni,
      stropOpatreni, stropProgramu, cenaRealizace: cena || null, uver, omezenoProgramem, omezenoCenou,
      podMinimem, malaCastka, moznost25, maxDoba, minDoba: NZU.doba.min, doba, zpravy,
      splatka: 0, splatkaBezna: 0, urokyStat: 0, rozdilMesicne: 0, celkemBezna: 0,
      dofinancovani: 0, dobaDofin: NZU.dobaDofin, splatkaDofin: 0, celkemMesicne: 0,
      usporaMesicne: 0, cistaZatez: 0, unesu: null,
    };
    if (podMinimem) return out;

    const n = doba * 12;
    out.splatka = uver / n;
    out.splatkaBezna = anuita(uver, sazbaRef, doba);
    out.celkemBezna = out.splatkaBezna * n;
    out.urokyStat = out.celkemBezna - uver;
    out.rozdilMesicne = out.splatkaBezna - out.splatka;

    out.dofinancovani = cena > 0 ? Math.max(0, cena - uver) : 0;
    out.dobaDofin = input.dobaDofin ? Math.max(1, Math.round(num(input.dobaDofin))) : NZU.dobaDofin;
    out.splatkaDofin = anuita(out.dofinancovani, sazbaRef, out.dobaDofin);
    // Součet zaokrouhlených částí, aby čísla na stránce šla sečíst (10 867 + 3 497 = 14 364).
    out.celkemMesicne = Math.round(out.splatka) + Math.round(out.splatkaDofin);

    const rocne = pos(input.energieRocne);
    if (rocne > 0) {
      const proc = input.usporaProcent == null ? (komplexni ? 30 : 15) : num(input.usporaProcent);
      out.usporaProcent = proc;
      out.usporaMesicne = (rocne * proc) / 100 / 12;
    }
    out.cistaZatez = out.celkemMesicne - Math.round(out.usporaMesicne);
    out.unesu = unesu(out.celkemMesicne, input.prijem, input.splatky);
    return out;
  }

  /** Text pro poptávku (05, kap. 6). sPrijmem = false vynechá příjem a splátky. */
  function shrnuti(input, out, sPrijmem = true) {
    input = input || {};
    const r = [];
    r.push(`NZÚ kalkulačka (${NZU.verzeKratce})`);
    if (out.rezim === 'rychle') {
      r.push('Rozsah: rychlý výpočet podle částky');
    } else {
      r.push('Rozsah: ' + (out.komplexni ? 'celková renovace' : 'dílčí oprava'));
      if (input.dum) r.push(popisDomu(input.dum));
      if (out.polozky.length) r.push('Opatření: ' + out.polozky.map((p) => p.kratce).join(', '));
    }
    r.push('Strop úvěru: ' + kc(out.uver) + (out.podMinimem ? ' (pod minimem programu)' : ''));
    if (!out.podMinimem) {
      r.push(`Doba: ${out.doba} ${let_(out.doba)} · splátka ${kc(out.splatka)}`);
      r.push(`Úroky hrazené státem: ${kc(out.urokyStat)} (srovnání ${pct(out.sazbaRef)})`);
    }
    if (out.cenaRealizace) r.push(`Cena realizace podle klienta: ${kc(out.cenaRealizace)} · dofinancovat ${kc(out.dofinancovani)}`);
    if (sPrijmem && pos(input.prijem) > 0) {
      r.push(`Příjem domácnosti: ${kc(pos(input.prijem))} · stávající splátky ${kc(pos(input.splatky))}` + (out.unesu ? ` · podíl splátek ${out.unesu.procent} %` : ''));
    }
    if (pos(input.energieRocne) > 0) r.push(`Energie: ${kc(pos(input.energieRocne))} ročně, odhad úspory ${Math.round(out.usporaProcent)} %`);
    return r.join('\n').replace(/ /g, ' ');
  }

  /* --- Čísla, která jsou ve statickém HTML a závisí na srovnávací sazbě ---
     Stránka je má napsaná pro čtení bez JavaScriptu; denní skript sazeb je přepočítá přes applyStatic(). */
  const MODELY = {
    q: { castka: 1000000, doba: 15 },          // hero a infografika 1
    A: { uver: 1956000, doba: 15 },            // modelový dům A
    B: { uver: 670000, doba: 15 },
    C: { uver: 300000, doba: 10 },
  };
  function staticValues(sazbaRef) {
    const v = { ref: pct(sazbaRef), refNum: String(sazbaRef).replace('.', ',') };
    Object.keys(MODELY).forEach((k) => {
      const m = MODELY[k];
      const o = nzuCalc({ rezim: 'rychle', castka: m.castka || m.uver, doba: m.doba, sazbaRef });
      v[k + '.uver'] = kc(o.uver);
      v[k + '.splatka'] = kc(o.splatka);
      v[k + '.bezna'] = kc(o.splatkaBezna);
      v[k + '.stat'] = kc(o.urokyStat);
      v[k + '.celkemBezna'] = kc(o.celkemBezna);
      v[k + '.rozdil'] = kc(o.rozdilMesicne);
      // šířky pruhů v infografice: jistina a úrok jako podíl z celkové částky běžného úvěru
      v[k + '.wJ'] = ((o.uver / o.celkemBezna) * 100).toFixed(2) + '%';
      v[k + '.wU'] = ((o.urokyStat / o.celkemBezna) * 100).toFixed(2) + '%';
    });
    return v;
  }

  /** Přepíše v HTML texty <x data-nzu="klíč">…</x>, šířky data-nzu-w a atribut data-ref na [data-nzu-ref]. */
  function applyStatic(html, sazbaRef) {
    const v = staticValues(sazbaRef);
    const missing = new Set();
    let out = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-nzu="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, key, _txt, close) => {
      if (!(key in v)) { missing.add(key); return all; }
      return open + v[key] + close;
    });
    out = out.replace(/<[a-z0-9]+\b[^>]*\sdata-nzu-w="([^"]+)"[^>]*>/g, (tag, key) => {
      if (!(key in v)) { missing.add(key); return tag; }
      return tag.replace(/style="width:[^";]*;?/, `style="width:${v[key]};`);
    });
    out = out.replace(/(<[a-z0-9]+\b[^>]*\sdata-nzu-ref\b[^>]*>)/g, (tag) => tag.replace(/data-ref="[^"]*"/, `data-ref="${sazbaRef}"`));
    return { html: out, missing: [...missing] };
  }

  return {
    NZU, TEXT, ZDROJ_NAZEV, anuita, maxDobaPro, odhadPloch, nzuCalc, unesu, shrnuti, staticValues, applyStatic, fmt, kc, pct,
    ROKY, TOPENI, HOTOVO, HOTOVO_VYLUCUJE, OBLAST, PRESETY, povolenoPodleRoku, duvodVypnuti, omezitPodleDomu, vypadaKomplexne, odhadDomu, popisDomu,
  };
});
