/* /fa/ Finanční přehled domácnosti: výpočty a vykreslení pro sdílený průvodce v krocích (data-wizard="fa" v ui.js).
   Matematika je ze společného jádra MM_FIN, grafy a formátování z MM_KIT, ochrana příjmu z INSURANCE_COMPUTATION.
   Kroky, uložení (jen záložka, trvale až na pokyn na 90 dní) a mazání řeší ui.js. Nic nejde do URL ani do analytiky.
   Musí se načíst před ui.js, aby průvodce našel window.MM_WIZ.fa už při prvním vykreslení. */
(function () {
  'use strict';
  const FN = window.MM_FIN, K = window.MM_KIT, I = window.INSURANCE_COMPUTATION;
  const root = document.querySelector('[data-wizard="fa"]');
  if (!root || !FN || !K || !I) return;
  const { nf, num, kc, clamp, esc, COL, yrsTxt, hbars, lifeRows, lifeMax, lifeList, lifeTable, table } = K;
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const host = K.chartHost();
  const P = FN.PARAMS;

  const val = (n) => { const e = root.querySelector(`[name="${n}"]`); return e ? e.value : ''; };
  const pctTxt = (v, d = 1) => v.toLocaleString('cs-CZ', { maximumFractionDigits: d }) + ' %';
  const monthsTxt = (m) => {
    if (m == null) return '—';
    const r = m >= 24 ? Math.round(m) : Math.round(m * 10) / 10;
    const w = r % 1 ? 'měsíce' : r === 1 ? 'měsíc' : r >= 2 && r <= 4 ? 'měsíce' : 'měsíců';
    return r.toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) + ' ' + w;
  };
  const row = (b, span, strong, hi) => `<div class="resrow${hi ? ' hi' : ''}"><div><b>${b}</b><span>${span}</span></div><strong>${strong}</strong></div>`;
  const out = (k, html) => $$(`[data-o="${k}"]`, document).forEach((x) => (x.innerHTML = html));
  const chart = (k, builder) => host.mount($$(`[data-chart="${k}"]`), builder);

  let last = null, liveTimer = 0, liveMsg = '';

  function compute(money) {
    const pos = (n) => Math.max(0, money(n));
    const v = {};
    v.age = clamp(Math.round(pos('vek')) || 35, 18, 90);
    v.partner = val('partner') === '1';
    v.typ = val('typ');
    v.biz = v.typ === 'osvc' || v.typ === 'sro';
    v.own = pos('prijem');
    v.inc = v.own + (v.partner ? pos('prijemPartner') : 0);
    v.exp = pos('vydaje');
    v.free = v.inc - v.exp;
    v.cash = pos('hotovost');
    v.rezM = FN.reserveMonths(v.cash, v.exp);
    v.firmM = v.biz ? FN.reserveMonths(pos('firmaHotovost'), pos('firmaNaklady')) : null;

    v.inv = pos('investice'); v.pen = pos('penzijni'); v.nem = pos('nemovitosti'); v.debt = pos('dluhy'); v.spl = pos('splatky');
    v.akt = v.cash + v.inv + v.pen + v.nem;
    v.jm = v.akt - v.debt;

    v.infl = clamp(+val('inflace') || P.inflation.value, 0, 15);
    v.fee = clamp(money('poplatek'), P.fee.min, P.fee.max);
    v.sc = P.scenarios.map((s) => ({ key: s.key, label: s.label, gross: s.gross, real: FN.scenarioReal(s.gross, v.fee, v.infl) }));
    v.goals = [1, 2, 3].map((i) => ({ name: val('c' + i), amt: pos('c' + i + 'k'), yrs: clamp(Math.round(pos('c' + i + 'r')), 0, 60) }))
      .filter((g) => g.name && g.amt > 0 && g.yrs > 0)
      .map((g) => {
        const n = g.yrs * 12;
        return Object.assign(g, { future: FN.inflate(g.amt, v.infl, g.yrs), flat: g.amt / n, pm: v.sc.map((s) => FN.pmtToTarget(g.amt, n, s.real, 0)) });
      });
    v.goalSum = v.goals.reduce((a, g) => a + g.pm[1], 0);
    v.goalShort = v.goals.some((g) => g.yrs < 5);

    v.rAge = clamp(Math.round(pos('vekRenta')) || 65, 30, 95);
    v.yrsTo = Math.max(0, v.rAge - v.age);
    v.rent = pos('renta'); v.dep = pos('vklad');
    v.wr = +val('cerpani') || P.withdrawal.value;
    v.start = v.inv + v.pen;
    v.cap = FN.capitalForWithdrawal(v.rent * 12, v.wr) || 0;
    v.rentSc = v.sc.map((s) => ({
      s, ytt: v.cap > 0 ? FN.yearsToTarget(v.start, v.dep, v.cap, s.real, Math.max(1, 100 - v.age)) : 0,
      need: v.cap > 0 && v.yrsTo > 0 ? FN.pmtToTarget(v.cap, v.yrsTo * 12, s.real, v.start) : null,
    }));

    v.kids = clamp(Math.round(pos('deti')), 0, 10);
    v.life = I.computeInsurance({ age: v.age, netIncome: v.own, expenses: v.exp, liabilities: v.debt, reserves: v.cash + v.inv,
      children: v.kids, hasSpouse: v.partner, isOsvc: v.typ === 'osvc' });
    return v;
  }

  function render(v, set) {
    /* 1. Měsíc a rezerva */
    set('inc', kc(v.inc)); set('exp', kc(v.exp)); set('free', kc(v.free));
    set('rezM', monthsTxt(v.rezM));
    out('rezSub', v.exp > 0 ? `Peníze na účtech ${kc(v.cash)} vydělené výdaji ${kc(v.exp)} za měsíc. Často se uvádí 3 až 6 měsíců výdajů.` : 'Zadejte měsíční výdaje domácnosti.');
    const rezRows = [];
    if (v.rezM != null) rezRows.push({ label: 'Domácnost', value: monthsTxt(v.rezM), parts: [{ n: 'Rezerva', v: Math.min(v.rezM, 12), c: COL.gold, t: 'Rezerva: ' + monthsTxt(v.rezM) }], range: [3, 6], note: 'Závorka pod pruhem: často uváděných 3 až 6 měsíců' });
    if (v.firmM != null) rezRows.push({ label: 'Podnikání, pevné náklady', short: 'Podnikání', value: monthsTxt(v.firmM), parts: [{ n: 'Rezerva podnikání', v: Math.min(v.firmM, 12), c: COL.ink, t: 'Podnikání: ' + monthsTxt(v.firmM) }] });
    chart('rez', (W) => (rezRows.length ? hbars(W, rezRows, 12, 'Rezerva v měsících výdajů, stupnice do 12 měsíců') : ''));
    let m1 = row('Zbývá měsíčně', 'Příjmy minus výdaje domácnosti', kc(v.free), true);
    if (v.inc > 0) m1 += row('Míra úspor', 'Kolik z čistých příjmů zůstává', pctTxt(Math.max(-999, (v.free / v.inc) * 100)));
    if (v.rezM != null && v.rezM > 6) {
      const over = v.cash - 6 * v.exp, loss = over - FN.deflate(over, v.infl, 10);
      m1 += row('Nad šest měsíců výdajů', `Pokud nevydělávají aspoň inflaci ${pctTxt(v.infl)}, ztratí za 10 let kupní sílu asi ${kc(loss)}`, kc(over));
    }
    if (v.firmM != null) m1 += row('Podnikání vydrží', 'Peníze na podnikatelském účtu vydělené pevnými náklady', monthsTxt(v.firmM));
    if (v.free < 0) m1 += `<p class="warn">Výdaje jsou vyšší než příjmy. Než se pustíte do cílů, vyplatí se projít, kde peníze odcházejí.</p>`;
    out('m1', m1);

    /* 2. Majetek a dluhy */
    set('akt', kc(v.akt)); set('pas', kc(v.debt)); set('jm', kc(v.jm)); set('jmBig', kc(v.jm));
    out('jmSub', `Majetek ${kc(v.akt)} minus dluhy ${kc(v.debt)}.`);
    const parts = [['Peníze na účtech', v.cash, COL.gold], ['Investice', v.inv, COL.ink], ['Penzijní spoření', v.pen, COL.pine], ['Nemovitosti', v.nem, COL.stone], ['Dluhy', v.debt, COL.mark]].filter((x) => x[1] > 0);
    const pmax = Math.max(1, ...parts.map((x) => x[1]));
    chart('maj', (W) => (parts.length ? hbars(W, parts.map((x) => ({ label: x[0], value: kc(x[1]), parts: [{ n: x[0], v: x[1], c: x[2] }] })), pmax, 'Složení majetku a dluhů') : ''));
    let m2 = row('Rychle dostupné', 'Účty a investice. Penzijní spoření a nemovitosti se rychle prodat nedají.', kc(v.cash + v.inv));
    if (v.akt > 0 && v.nem > 0) m2 += row('Podíl nemovitostí', 'Z celkového majetku', pctTxt(FN.share(v.nem, v.akt)));
    if (v.spl > 0 && v.inc > 0) m2 += row('Splátky z příjmů', 'Podíl splátek na čistých příjmech domácnosti', pctTxt(FN.share(v.spl, v.inc)));
    out('m2', m2);
    out('t2', table(['Položka', 'Částka'], [['Peníze na účtech', kc(v.cash)], ['Investice', kc(v.inv)], ['Penzijní spoření', kc(v.pen)], ['Nemovitosti', kc(v.nem)], ['Majetek celkem', kc(v.akt)], ['Dluhy', kc(v.debt)], ['Čisté jmění', kc(v.jm)]]));

    /* 3. Cíle */
    if (v.goals.length) {
      set('cilSum', kc(v.goalSum));
      out('cilSub', `Volných peněz je ${kc(v.free)} měsíčně. Částky jsou v dnešních korunách, každý rok je navyšte o inflaci.`);
      // Úzká tabulka i pro mobil: termín a cenu tehdy píšu pod název cíle, částky bez „Kč“ (jsou v záhlaví).
      const head = ['Cíl<small>měsíčně v Kč</small>', 'Bez výnosu<small>nad inflaci</small>', ...v.sc.map((s) => `${s.label}<small>${pctTxt(s.real)} ročně</small>`)];
      const rows = v.goals.map((g) => [`${esc(g.name)}<small>za ${yrsTxt(g.yrs)}, tehdy ${kc(g.future)}</small>`, num(g.flat), ...g.pm.map((p) => num(p))]);
      rows.push(['<b>Celkem</b>', `<b>${num(v.goals.reduce((a, g) => a + g.flat, 0))}</b>`, ...v.sc.map((s, i) => `<b>${num(v.goals.reduce((a, g) => a + g.pm[i], 0))}</b>`)]);
      out('t3', table(head, rows));
      const notes = [];
      if (v.goalSum > v.free) notes.push('Cíle teď stojí víc, než měsíčně zbývá. Pomůže pořadí, posunutí termínu nebo menší částka.');
      if (v.goalShort) notes.push('U cílů do 5 let počítejte spíš se sloupcem bez výnosu: na krátkou dobu může investice skončit i ve ztrátě.');
      notes.push(`Výnosy scénářů jsou po poplatcích ${pctTxt(v.fee)} a inflaci ${pctTxt(v.infl)}, z hrubých ${P.scenarios.map((s) => s.gross).join(', ')} % ročně. Nejsou spolehlivým ukazatelem budoucích výsledků, skutečný výsledek může být nižší i záporný.`);
      out('cilNote', notes.join(' '));
    } else {
      set('cilSum', '—'); out('cilSub', 'Vyberte aspoň jeden cíl a zadejte cenu a počet let.'); out('t3', ''); out('cilNote', '');
    }

    /* 4. Renta */
    set('rentaCap', v.cap > 0 ? kc(v.cap) : '—');
    out('rentaSub', v.cap > 0
      ? `Renta ${kc(v.rent)} měsíčně při výběru ${pctTxt(v.wr)} ročně.` + (v.yrsTo > 0 ? ` Za ${yrsTxt(v.yrsTo)} bude stejná kupní síla stát asi ${kc(FN.inflate(v.rent, v.infl, v.yrsTo))} měsíčně.` : '')
      : 'Zadejte, kolik byste chtěli měsíčně.');
    const needs = v.rentSc.map((r) => r.need || 0);
    const rmax = Math.max(1, ...needs, v.dep) * 1.05;
    chart('renta', (W) => (v.cap > 0 && v.yrsTo > 0 ? hbars(W, v.rentSc.map((r, i) => ({
      label: `${r.s.label} scénář, ${pctTxt(r.s.real)} po inflaci`, short: r.s.label,
      value: r.need === 0 ? 'už stačí' : kc(r.need) + ' měsíčně',
      parts: [{ n: 'Potřebný vklad', v: r.need || 0, c: COL.gold, t: 'Potřebný vklad: ' + kc(r.need || 0) + ' měsíčně' }],
      mark: v.dep, note: i === v.rentSc.length - 1 && v.dep > 0 ? `Svislá čárka je váš současný vklad ${kc(v.dep)}` : '',
    })), rmax, `Měsíční vklad potřebný do ${v.rAge} let podle scénáře`) : ''));
    const when = (r) => (r.ytt == null ? 'ani do 100 let věku' : r.ytt === 0 ? 'už teď' : `za ${yrsTxt(Math.ceil(r.ytt))}, v ${v.age + Math.ceil(r.ytt)} letech`);
    const whenCell = (r) => (r.ytt == null ? 'ani do 100 let' : r.ytt === 0 ? 'už teď' : `za ${yrsTxt(Math.ceil(r.ytt))}<small>v ${v.age + Math.ceil(r.ytt)} letech</small>`);
    out('t4', v.cap > 0 ? table(['Scénář<small>výnos po inflaci</small>', 'Při dnešním<small>vkladu</small>', v.yrsTo > 0 ? `Měsíčně<small>do ${v.rAge} let</small>` : 'Měsíčně'],
      v.rentSc.map((r) => [`${r.s.label}<small>${pctTxt(r.s.real)} ročně</small>`, whenCell(r), r.need == null ? '—' : r.need === 0 ? 'už stačí' : kc(r.need)])) : '');
    out('t4b', v.rent > 0 ? table(['Výběr ročně', 'Potřebný majetek'], P.withdrawal.reference.map((x) => [`${pctTxt(x.rate, 2)}<small>${esc(x.note)}</small>`, kc(FN.capitalForWithdrawal(v.rent * 12, x.rate))])) : '');

    /* 5. Ochrana příjmu */
    const l = v.life;
    set('lgap', kc(l.invalidityGapMonthly));
    chart('life', (W) => hbars(W, lifeRows(l), lifeMax(l), 'Výpadek příjmu při nemoci a invaliditě: odhad od státu a co chybí'));
    out('m5', lifeList(l));
    out('t5', lifeTable(l));

    /* 6. Souhrn: postřehy bez doporučení */
    const obs = [];
    if (v.rezM != null) obs.push(v.rezM < 3 ? `Rezerva pokryje ${monthsTxt(v.rezM)} výdajů. Často se uvádí 3 až 6 měsíců.`
      : v.rezM > 6 ? `Na účtech leží ${monthsTxt(v.rezM)} výdajů, tedy víc, než se obvykle drží jako rezerva.`
      : `Rezerva ${monthsTxt(v.rezM)} je v často uváděném rozmezí 3 až 6 měsíců.`);
    if (v.goals.length) obs.push(`Cíle by ve středním scénáři stály asi ${kc(v.goalSum)} měsíčně, volných peněz je ${kc(v.free)}.`);
    if (v.cap > 0) { const b = v.rentSc[1]; obs.push(`Na rentu ${kc(v.rent)} je potřeba asi ${kc(v.cap)}. Při dnešním vkladu a středním scénáři to vychází ${when(b)}.`); }
    if (l.invalidityGapMonthly > 0) obs.push(`Při invaliditě by podle hrubého modelu chybělo asi ${kc(l.invalidityGapMonthly)} měsíčně.`);
    out('obs', obs.map((t) => `<li>${t}</li>`).join(''));
  }

  function announce(v, at) {
    const msg = [
      `Zbývá ${kc(v.free)} měsíčně, rezerva vystačí na ${monthsTxt(v.rezM)}.`,
      `Čisté jmění ${kc(v.jm)}.`,
      v.goals.length ? `Na cíle ${kc(v.goalSum)} měsíčně ve středním scénáři.` : '',
      v.cap > 0 ? `Na rentu je potřeba ${kc(v.cap)}.` : '',
      `Při invaliditě by chybělo ${kc(v.life.invalidityGapMonthly)} měsíčně.`,
      '',
    ][at] || '';
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => { if (msg !== liveMsg) { liveMsg = msg; out('live', esc(msg)); } }, 900);
  }

  const toggle = () => $$('[data-show]').forEach((el) => {
    const [k, vs] = el.dataset.show.split(':');
    el.hidden = !vs.split(',').includes(val(k));
  });

  window.MM_WIZ = window.MM_WIZ || {};
  window.MM_WIZ.fa = {
    live(r, t) {
      toggle();
      const v = compute(t.money);
      render(v, t.set);
      host.gc();
      announce(v, t.at);
      last = v;
    },
  };

  /* Částky po opuštění pole naformátuji s mezerami (ui.js je pak uloží už naformátované). */
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.matches || !t.matches('[data-money]')) return;
    const n = +String(t.value).replace(/\s/g, '').replace(',', '.');
    t.value = isFinite(n) && n > 0 ? nf.format(Math.round(n)) : '0';
  });

  /* Tisk a PDF: tiskový blok dostane datum a předpoklady; funguje i pro Ctrl+P. */
  const fillPrint = () => {
    if (!last) return;
    $$('details.tbl').forEach((d) => (d.open = true));
    out('pDate', `Vytvořeno ${new Date().toLocaleDateString('cs-CZ')} na www.marek-marek.cz/fa/. Verze předpokladů ${P.version}, ověřeno ${P.checked}.`);
    out('pAssume', `Předpoklady: inflace ${pctTxt(last.infl)} ročně, poplatky ${pctTxt(last.fee)} ročně, scénáře ${P.scenarios.map((s) => s.gross).join(', ')} % ročně před poplatky, po poplatcích a inflaci ${last.sc.map((s) => pctTxt(s.real)).join(', ')}. Výběr z majetku ${pctTxt(last.wr)} ročně.`);
  };
  window.addEventListener('beforeprint', fillPrint);
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-print]')) { fillPrint(); window.print(); return; }
    if (e.target.closest('[data-handoff]') && last) {
      try {
        sessionStorage.setItem('mm-fa-handoff', JSON.stringify({ age: last.age, income: last.own, expenses: last.exp, reserves: last.cash, liab: last.debt,
          initial: last.inv, monthly: last.dep, kids: last.kids, retAge: last.rAge, partner: last.partner ? '1' : '0', osvc: last.typ === 'osvc' ? '1' : '0' }));
      } catch (err) {}
    }
  });

  /* Texty předpokladů v sekci Jak to počítám beru z datovaných parametrů jádra. */
  out('pInfl', esc(P.inflation.note));
  out('pChecked', esc(P.checked));

  /* Souhrn pro zaškrtávátko „Připojit hodnoty výpočtu“ v kontaktním okně (ui.js). Připojí se jen se zaškrtnutím. */
  window.MM_summary = () => {
    if (!last) return '';
    const a = [`zbývá ${kc(last.free)} měs.`, `rezerva ${monthsTxt(last.rezM)}`, `čisté jmění ${kc(last.jm)}`];
    if (last.goals.length) a.push(`cíle ~${kc(last.goalSum)} měs.`);
    if (last.cap > 0) a.push(`renta ${kc(last.rent)}: potřeba ${kc(last.cap)}`);
    a.push(`invalidita chybí ~${kc(last.life.invalidityGapMonthly)} měs.`);
    return 'Finanční přehled: ' + a.join('; ');
  };
})();
