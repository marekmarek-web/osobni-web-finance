/* Nová zelená úsporám: hero mini výpočet, skladačka „Poskládejte si opravu“ (dům, opatření, úvěr),
   infografika, dům s body, pole poptávek, UTM a události GA4 (jen se souhlasem s cookies).
   Výpočet a pravidla programu jsou v nzu-calc.js. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.NZU_CALC;
  const ss = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const consent = () => { try { return localStorage.getItem('mm-cookies-v3') === 'yes'; } catch (e) { return false; } };
  /* GA4: jen když člověk povolil analytiku (ui.js pak definuje window.gtag). */
  const ev = (name, params) => { if (consent() && typeof window.gtag === 'function') window.gtag('event', name, params || {}); };
  const page = /oprav-dum-po-babicce/.test(location.pathname) ? 'babicka' : 'pilir';

  /* --- UTM a partner: z adresy do sessionStorage, odtud do poptávek --- */
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'partner'];
  (function () {
    const q = new URLSearchParams(location.search), cur = ss.get('mm-nzu-utm') || {};
    let ch = false;
    UTM_KEYS.forEach((k) => { const v = q.get(k); if (v) { cur[k] = v.slice(0, 120); ch = true; } });
    if (ch) ss.set('mm-nzu-utm', cur);
  })();
  const hid = (form, name, value) => {
    let i = form.querySelector(`input[type=hidden][name="${name}"]`);
    if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = name; form.appendChild(i); }
    i.value = value == null ? '' : value;
  };
  const putUtm = (form) => { const u = ss.get('mm-nzu-utm') || {}; UTM_KEYS.forEach((k) => hid(form, k, u[k] || '')); };

  /* ================= Kalkulačka ================= */
  const refEl = $('[data-nzu-ref]');
  const REF = refEl && +refEl.dataset.ref > 0 ? +refEl.dataset.ref : 5.79;
  const S = {
    castka: 1000000, dobaHero: null, dobaUser: null, sazbaOwn: null,
    komplexni: false, pamatka: false, cena: null,
    energie: null, uspora: null, prijem: null, splatky: null,
    plocha: 120, podlazi: 2, rok: null, topeni: null, hotovo: new Set(),
  };
  let lastIn = null, lastOut = null, started = false;

  const RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const numIn = (el) => { if (!el) return null; const v = String(el.value).replace(/[\s ]/g, '').replace(',', '.'); if (v === '') return null; const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; };
  const paint = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
  const setRange = (r, v) => { if (!r) return; r.value = v; paint(r); };
  const lets = (n) => n + ' ' + (n === 1 ? 'rok' : n >= 2 && n <= 4 ? 'roky' : 'let');
  const setT = (sel, txt, root = document) => $$(sel, root).forEach((e) => { e.textContent = txt; });
  const start = (rezim) => { if (!started) { started = true; ev('nzu_calc_start', { rezim }); } };
  const sazba = () => (S.sazbaOwn > 0 ? S.sazbaOwn : REF);
  const dec = (v) => String(v).replace('.', ',');
  const m2 = (v) => C.fmt(v) + '\u00a0m²';
  const sp = (t) => t.replace(/\u00a0/g, ' ');

  /* Čísla, která se „dopočítávají“: krátký náběh k nové hodnotě, bez animace při omezeném pohybu. */
  let animOk = false;
  function tween(el, to, f) {
    const from = el._v == null ? to : el._v;
    el._v = to;
    if (el._raf) cancelAnimationFrame(el._raf);
    if (!animOk || RM.matches || from === to || !el.isConnected) { el.textContent = f(to); return; }
    const t0 = performance.now(), dur = 520;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = f(from + (to - from) * e);
      if (k < 1) el._raf = requestAnimationFrame(step); else el._raf = 0;
    };
    el._raf = requestAnimationFrame(step);
  }
  const tweenAll = (sel, to, f, root = document) => $$(sel, root).forEach((e) => tween(e, to, f));

  /* Pruhy „Kam jdou vaše splátky“ (hero infografika i graf ve výsledku). */
  function bars(root, o) {
    if (!root) return;
    const tot = o.celkemBezna || 1;
    const w = { j: (o.uver / tot) * 100, u: (o.urokyStat / tot) * 100 };
    $$('[data-g-w]', root).forEach((e) => { e.style.width = w[e.dataset.gW].toFixed(2) + '%'; });
    const v = { celkemBezna: C.kc(o.celkemBezna), bezna: C.kc(o.splatkaBezna), jistina: C.kc(o.uver), urok: C.kc(o.urokyStat), celkemNzu: C.kc(o.uver), splatka: C.kc(o.splatka) };
    $$('[data-g]', root).forEach((e) => { if (v[e.dataset.g] != null) e.textContent = v[e.dataset.g]; });
    root.setAttribute('aria-label', `Běžný úvěr: jistina ${v.jistina} a úrok ${v.urok}, celkem ${v.celkemBezna}, splátka ${v.bezna} měsíčně. Úvěr z NZÚ: jistina ${v.jistina}, úrok platí stát, splátka ${v.splatka} měsíčně.`);
  }

  /* Hero mini výpočet a infografika 1 (vždy rychlý výpočet podle částky). */
  function renderHero() {
    const mini = $('[data-mini]');
    const o = C.nzuCalc({ rezim: 'rychle', castka: S.castka, doba: S.dobaHero, sazbaRef: sazba() });
    if (mini) {
      setT('[data-m="castka"]', C.kc(o.uver), mini); setT('[data-m="doba"]', lets(o.doba), mini); setT('[data-m="dobaMax"]', lets(o.maxDoba), mini);
      setT('[data-m="splatka"]', C.kc(o.splatka), mini); setT('[data-m="vratim"]', C.kc(o.uver), mini); setT('[data-m="stat"]', C.kc(o.urokyStat), mini);
      setT('[data-m="ref"]', C.pct(sazba()), mini);
      const rc = $('[data-m-in="castka"]', mini), rd = $('[data-m-in="doba"]', mini);
      if (rc) { if (+rc.value !== S.castka) setRange(rc, S.castka); rc.setAttribute('aria-valuetext', sp(C.kc(S.castka))); }
      if (rd) { rd.max = o.maxDoba; setRange(rd, o.doba); rd.setAttribute('aria-valuetext', lets(o.doba)); }
    }
    const ig = $('[data-g-root="ig"]');
    if (ig) { bars(ig, o); setT('[data-g="rozdil"]', C.kc(o.rozdilMesicne)); setT('[data-g="doba"]', lets(o.doba)); }
  }

  /* ---------- Skladačka: opatření ---------- */
  const ZDROJE = [
    ['tc-vzduch-voda', 'Čerpadlo vzduch–voda'], ['tc-zeme-voda', 'Čerpadlo země–voda, voda–voda, hybridní'],
    ['tc-vzduch-vzduch', 'Čerpadlo vzduch–vzduch'], ['kotel-bio', 'Kotel na biomasu'], ['kotel-bio-plus', 'Kotel na biomasu se zásobníkem pelet'],
    ['kamna', 'Kamna na biomasu'], ['kamna-aku', 'Akumulační kamna'], ['czt', 'Napojení na teplárnu'], ['plyn', 'Plynový kotel'],
  ];
  /* a2/a1: kde na domě (souřadnice obrázku) stojí popisek u patrového a přízemního domu. */
  const MEAS = [
    { id: 'stena', g: 'A', typ: 'm2', min: 10, max: 500, krok: 5, sv: true, nazev: 'Fasáda', lab: 'Fasáda', sazba: '3 500 Kč za m²', a2: [36, 300], a1: [36, 398] },
    { id: 'strecha', g: 'A', typ: 'm2', min: 10, max: 450, krok: 5, sv: true, nazev: 'Střecha', lab: 'Střecha', sazba: '3 500 Kč za m²', a2: [150, 150], a1: [150, 258] },
    { id: 'strop', g: 'A', typ: 'm2', min: 10, max: 350, krok: 5, sv: true, nazev: 'Strop pod půdou', lab: 'Strop', sazba: '2 000 Kč za m²', a2: [410, 222], a1: [410, 330] },
    { id: 'zemina', g: 'A', typ: 'm2', min: 10, max: 350, krok: 5, sv: true, nazev: 'Podlaha na terénu', lab: 'Podlaha', sazba: '5 000 Kč za m²', a2: [376, 443], a1: [376, 443] },
    { id: 'okna', g: 'A', typ: 'm2', min: 2, max: 100, krok: 1, nazev: 'Okna a dveře', lab: 'Okna', sazba: '12 000 Kč za m²', a2: [190, 330], a1: [190, 428] },
    { id: 'stineni', g: 'A', typ: 'm2', min: 2, max: 60, krok: 1, nazev: 'Venkovní žaluzie, rolety', lab: 'Žaluzie', sazba: '3 000 Kč za m², jen s okny nebo fasádou', a2: [412, 330], a1: [190, 338] },
    { id: 'zdroj', g: 'C', typ: 'zdroj', nazev: 'Nové topení', lab: 'Topení', sazba: '100 000 až 400 000 Kč podle zdroje', a2: [558, 376], a1: [558, 376] },
    { id: 'fve', g: 'C', typ: 'fve', nazev: 'Fotovoltaika s baterií', lab: 'Panely', sazba: '25 000 Kč za kWp + 15 000 Kč za kWh, nejvýš 400 000 Kč', a2: [452, 132], a1: [452, 240] },
    { id: 'voda', g: 'C', typ: 'flag', nazev: 'Ohřev vody', lab: 'Ohřev vody', sazba: '100 000 Kč', a2: [252, 357], a1: [284, 364] },
    { id: 'vzt', g: 'C', typ: 'flag', nazev: 'Větrání s rekuperací', lab: 'Rekuperace', sazba: '200 000 Kč', a2: [271, 165], a1: [271, 273] },
    { id: 'odpadniVoda', g: 'C', typ: 'flag', nazev: 'Teplo z odpadní vody', sazba: '100 000 Kč' },
    { id: 'destovka', g: 'D', typ: 'flag', nazev: 'Dešťová voda', lab: 'Dešťovka', sazba: '100 000 Kč', a2: [72, 485], a1: [72, 485] },
    { id: 'sedaVoda', g: 'D', typ: 'flag', nazev: 'Šedá voda', sazba: '150 000 Kč' },
    { id: 'zelenaStrecha', g: 'D', typ: 'm2', min: 5, max: 150, krok: 5, nazev: 'Zelená střecha', sazba: '2 000 Kč za m², nejvýš 150 000 Kč' },
  ];
  const MID = Object.fromEntries(MEAS.map((m) => [m.id, m]));
  const SKUP = [['A', 'Zateplení a okna'], ['C', 'Topení a energie'], ['D', 'Voda a zelená střecha']];
  const PALETA = ['var(--gold)', 'var(--ink)', 'var(--gold-mark)', 'var(--gold-soft)', 'var(--mute)', 'var(--sand-2)'];
  /* Stav opatření: on, q (m²), manual (ručně upraveno), sv (svépomoc), typ zdroje, kWp a kWh. */
  const M = {};
  MEAS.forEach((m) => { M[m.id] = { on: false, q: 0, manual: false, sv: false }; });
  M.zdroj.typ = 'tc-vzduch-voda'; M.fve.kwp = 5; M.fve.kwh = 5; M.zelenaStrecha.q = 40;
  let batNote = false;

  const dumInfo = () => ({ plocha: S.plocha, podlazi: S.podlazi, rok: S.rok, topeni: S.topeni, hotovo: [...S.hotovo] });
  const povoleno = () => C.povolenoPodleRoku(S.rok);
  function odhad(vse) {
    const e = C.odhadDomu(S.plocha, S.podlazi);
    ['stena', 'strecha', 'strop', 'zemina', 'okna', 'stineni'].forEach((k) => {
      if (vse) M[k].manual = false;
      if (!M[k].manual) M[k].q = Math.min(MID[k].max, Math.max(MID[k].min, e[k]));
    });
  }
  function rawOp() {
    const op = { svepomoc: {} };
    MEAS.forEach((m) => {
      const s = M[m.id]; if (!s.on) return;
      if (m.typ === 'm2') op[m.id] = s.q;
      else if (m.typ === 'zdroj') op.zdroj = s.typ;
      else if (m.typ === 'fve') op.fve = { kwp: s.kwp, kwh: s.kwh };
      else op[m.id] = true;
      if (m.sv && s.sv) op.svepomoc[m.id] = true;
    });
    return op;
  }
  const opatreni = () => C.omezitPodleDomu(rawOp(), dumInfo()).opatreni;
  const duvod = (id) => C.duvodVypnuti(id, dumInfo(), opatreni());
  const komplexniEff = () => S.komplexni && povoleno().zatepleni;

  function input() {
    return {
      rezim: 'dum', sazbaRef: sazba(), doba: S.dobaUser, opatreni: opatreni(), komplexni: komplexniEff(), pamatka: S.pamatka,
      cenaRealizace: S.cena, energieRocne: S.energie, usporaProcent: S.uspora, prijem: S.prijem, splatky: S.splatky, dum: dumInfo(),
    };
  }

  function applyPreset(key) {
    const p = C.PRESETY[key]; if (!p) return;
    MEAS.forEach((m) => { M[m.id].on = false; M[m.id].sv = false; });
    odhad(true);
    Object.keys(p.opatreni).forEach((k) => {
      const v = p.opatreni[k], s = M[k]; s.on = true;
      if (k === 'zdroj') s.typ = v;
      else if (k === 'fve') { s.kwp = v.kwp; s.kwh = v.kwh; }
      else if (typeof v === 'number') { s.q = v; s.manual = true; }
    });
    S.komplexni = !!p.komplexni;
    if (p.rok) S.rok = p.rok; else if (!povoleno().zatepleni) S.rok = '1946-1979';
    S.hotovo.clear();
    if (S.topeni === 'tc' && p.opatreni.zdroj) S.topeni = null;
    S.dobaUser = null; batNote = false;
  }
  /* Který rychlý start odpovídá tomu, co je teď poskládané. */
  function presetMatch() {
    const sig = (op, k) => JSON.stringify(Object.keys(op).filter((x) => x !== 'svepomoc').sort().map((x) => [x, op[x]])) + '|' + k;
    const cur = sig(opatreni(), komplexniEff());
    return Object.keys(C.PRESETY).find((k) => sig(C.PRESETY[k].opatreni, !!C.PRESETY[k].komplexni) === cur) || null;
  }

  /* ---------- Skladačka: DOM ---------- */
  const calc = $('[data-calc]');
  const houseB = calc && $('[data-house-b]', calc);
  const svg = houseB && $('[data-svg]', houseB);
  const VB = { 2: [-30, 70, 690, 450], 1: [-30, 178, 690, 342] };
  let pops = null;

  function buildList() {
    const list = $('[data-list]', calc);
    list.innerHTML = SKUP.map(([g, t]) => `<div class="ob-grp" data-grp="${g}"><h4>${t}</h4><p class="ob-why" data-grp-why hidden></p><ul>${MEAS.filter((m) => m.g === g).map((m) => {
      let tune = '';
      if (m.typ === 'm2') {
        tune = `<div class="ob-tune" data-tune="${m.id}" hidden><div class="ob-stp"><button type="button" class="ob-pm" data-pm="-" aria-label="Ubrat ${m.nazev.toLowerCase()}">−</button>`
          + `<div class="f"><label for="ob-q-${m.id}">Plocha<output data-q-o>0 m²</output></label><input id="ob-q-${m.id}" type="range" min="${m.min}" max="${m.max}" step="1" data-q></div>`
          + `<button type="button" class="ob-pm" data-pm="+" aria-label="Přidat ${m.nazev.toLowerCase()}">+</button></div>`
          + (m.sv ? '<label class="check"><input type="checkbox" data-sv><span>Udělám svépomocí</span></label>' : '') + '</div>';
      } else if (m.typ === 'zdroj') {
        tune = `<div class="ob-tune" data-tune="zdroj" hidden><div class="inp"><label for="nzu-zdroj">Zdroj tepla</label><select id="nzu-zdroj" data-zdroj>${ZDROJE.map(([v, n]) => `<option value="${v}">${n} · ${C.fmt(v === 'plyn' ? 0 : C.NZU.zdroj[v])} Kč</option>`).join('')}</select></div></div>`;
      } else if (m.typ === 'fve') {
        tune = '<div class="ob-tune" data-tune="fve" hidden><div class="f"><label for="nzu-kwp">Výkon panelů<output data-kwpo>5 kWp</output></label><input id="nzu-kwp" type="range" min="3" max="15" step="0.5" value="5" data-kwp><div class="ends"><span>3 kWp</span><span>15 kWp</span></div></div>'
          + '<div class="f"><label for="nzu-kwh">Baterie<output data-kwho>5 kWh</output></label><input id="nzu-kwh" type="range" min="3" max="30" step="0.5" value="5" data-kwh><div class="ends"><span>3 kWh</span><span>30 kWh</span></div></div></div>';
      }
      return `<li class="ob-m" data-m="${m.id}"><button type="button" class="ob-mb" data-mb="${m.id}" aria-pressed="false"><i class="ob-tick" aria-hidden="true"></i><span class="ob-mn"><b>${m.nazev}</b><small data-m-sub>${m.sazba}</small></span><span class="ob-ma" data-m-amt></span></button>${tune}</li>`;
    }).join('')}</ul></div>`).join('');
    $('[data-zdroj]', list).value = M.zdroj.typ;
  }

  function buildLabels() {
    const box = $('[data-labels]', houseB);
    box.innerHTML = MEAS.filter((m) => m.a2).map((m) => `<button type="button" class="ob-lb" data-lb="${m.id}" aria-pressed="false" aria-label="${m.nazev}"><i aria-hidden="true"></i><span>${m.lab}</span></button>`).join('')
      + '<div class="ob-pops" data-pops aria-hidden="true"></div>';
    pops = $('[data-pops]', box);
  }
  /* Souřadnice obrázku → procenta v rámečku domu. */
  function at(xy) {
    const vb = VB[S.podlazi];
    return { left: ((xy[0] - vb[0]) / vb[2]) * 100 + '%', top: ((xy[1] - vb[1]) / vb[3]) * 100 + '%' };
  }
  function placeHouse() {
    const vb = VB[S.podlazi];
    svg.setAttribute('viewBox', vb.join(' '));
    houseB.style.aspectRatio = vb[2] + ' / ' + vb[3];
    houseB.dataset.pd = S.podlazi;
    $$('[data-lb]', houseB).forEach((b) => { const m = MID[b.dataset.lb], p = at(S.podlazi === 1 ? m.a1 : m.a2); b.style.left = p.left; b.style.top = p.top; });
  }
  function pop(id, amount, minus) {
    const m = MID[id];
    if (!pops || !m.a2 || RM.matches) return;
    const p = at(S.podlazi === 1 ? m.a1 : m.a2);
    const el = document.createElement('span');
    el.className = 'ob-pop' + (minus ? ' minus' : '');
    el.textContent = (minus ? '− ' : '+ ') + C.kc(amount);
    el.style.left = p.left; el.style.top = p.top;
    pops.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
  function spring(id) {
    if (RM.matches) return;
    $$(`[data-part="${id}"]`, svg).forEach((g) => { g.classList.remove('spring'); void g.getBBox(); g.classList.add('spring'); });
  }

  const castOf = (o, id) => { const p = o.polozky.find((x) => x.id === id); return p ? p.strop : 0; };
  function toggle(id) {
    if (duvod(id)) return;
    start('dum');
    const before = lastOut ? castOf(lastOut, id) : 0;
    M[id].on = !M[id].on; batNote = false;
    if (M[id].on && MID[id].typ === 'm2' && !M[id].manual && MID[id].g === 'A') odhad(false);
    render();
    if (M[id].on) { spring(id); pop(id, castOf(lastOut, id)); } else if (before) pop(id, before, true);
  }

  function chipGroup(sel, cur) { $$(`${sel} button`, calc).forEach((b) => b.setAttribute('aria-pressed', cur(b.dataset.v))); }

  function renderBuilder(o) {
    const pv = povoleno(), op = opatreni();
    // krok 1
    chipGroup('[data-rok]', (v) => v === S.rok);
    chipGroup('[data-topeni]', (v) => v === S.topeni);
    chipGroup('[data-hotovo]', (v) => S.hotovo.has(v));
    chipGroup('[data-podlazi]', (v) => +v === S.podlazi);
    const pm = presetMatch();
    $$('[data-preset]', calc).forEach((b) => b.setAttribute('aria-pressed', b.dataset.preset === pm));
    $('[data-pre-note]', calc).hidden = pm !== 'babicka' || started;
    const rw = $('[data-rok-why]', calc);
    rw.hidden = pv.zatepleni; rw.textContent = pv.nic ? C.TEXT.novyDum : C.TEXT.zatepleniRok;
    const tw = $('[data-top-why]', calc);
    const tt = S.topeni === 'uhli' ? C.TEXT.uhli : S.topeni === 'plyn' ? C.TEXT.plyn : '';
    tw.hidden = !tt; tw.textContent = tt;
    // krok 2: nový dům
    const nv = $('[data-novy]', calc); nv.hidden = !pv.nic; $('[data-novy-t]', calc).textContent = C.TEXT.novyDum.replace(/^Tenhle program je pro starší domy\. /, '');
    calc.classList.toggle('ob-nic', pv.nic);
    // části domu a řádky seznamu
    MEAS.forEach((m, i) => {
      const s = M[m.id], d = duvod(m.id), on = s.on && !d, done = d && d.kod === 'hotovo';
      const li = $(`[data-m="${m.id}"]`, calc), mb = $('[data-mb]', li);
      mb.setAttribute('aria-pressed', on); mb.disabled = !!d;
      li.classList.toggle('on', on); li.classList.toggle('off', !!d); li.classList.toggle('done', !!done);
      $('[data-m-sub]', li).textContent = d ? d.text : m.sazba;
      const amt = castOf(o, m.id);
      $('[data-m-amt]', li).textContent = on ? (m.id === 'zdroj' && s.typ === 'plyn' ? '0 Kč' : '+ ' + C.kc(amt)) : '';
      const tu = $('[data-tune]', li); if (tu) tu.hidden = !on;
      if (on && m.typ === 'm2') {
        const r = $('[data-q]', li); if (+r.value !== s.q) setRange(r, s.q); else paint(r);
        const extra = m.id === 'okna' ? ` · asi ${Math.max(1, Math.round(s.q / 2))} ${Math.round(s.q / 2) >= 2 && Math.round(s.q / 2) <= 4 ? 'okna' : Math.round(s.q / 2) <= 1 ? 'okno' : 'oken'}` : '';
        $('[data-q-o]', li).textContent = m2(s.q) + (s.manual || m.id === 'zelenaStrecha' ? '' : ' · odhad') + extra;
        r.setAttribute('aria-valuetext', sp(m2(s.q)));
        const sv = $('[data-sv]', li); if (sv) sv.checked = s.sv;
      }
      $$(`[data-part="${m.id}"]`, svg).forEach((g) => { g.classList.toggle('on', on); g.classList.toggle('off', !!d && !done); g.classList.toggle('done', !!done); });
      const lb = $(`[data-lb="${m.id}"]`, houseB);
      if (lb) {
        lb.setAttribute('aria-pressed', on); lb.disabled = !!d && !done; lb.classList.toggle('done', !!done);
        lb.setAttribute('aria-label', m.nazev + (done ? ', máte hotové' : d ? ', ' + d.text : ''));
        if (done) lb.disabled = true;
      }
    });
    // důvody u skupin
    $$('[data-grp]', calc).forEach((g) => {
      const w = $('[data-grp-why]', g), k = g.dataset.grp;
      const t = k === 'A' && !pv.zatepleni ? C.TEXT.zatepleniRok : k === 'C' && !pv.zdroje ? C.TEXT.zdrojeRok : '';
      w.hidden = !t || pv.nic; w.textContent = t;
    });
    // FVE
    setT('[data-kwpo]', dec(M.fve.kwp) + ' kWp', calc); setT('[data-kwho]', dec(M.fve.kwh) + ' kWh', calc);
    const kwp = $('[data-kwp]', calc), kwh = $('[data-kwh]', calc);
    setRange(kwp, M.fve.kwp); setRange(kwh, M.fve.kwh);
    kwp.setAttribute('aria-valuetext', dec(M.fve.kwp) + ' kWp'); kwh.setAttribute('aria-valuetext', dec(M.fve.kwh) + ' kWh');
    // měřák
    const cap = o.stropProgramu, sum = o.stropOpatreni, MAX = C.NZU.maxKomplexni;
    const filled = Math.min(sum, cap);
    $('[data-g-fill]', calc).style.width = (filled / MAX) * 100 + '%';
    const over = $('[data-g-over]', calc);
    over.style.left = (cap / MAX) * 100 + '%';
    over.style.width = sum > cap ? ((Math.min(sum, MAX) - cap) / MAX) * 100 + '%' : '0%';
    const meter = $('[data-meter]', calc);
    meter.classList.toggle('capped', sum > cap); meter.classList.toggle('kompl', o.komplexni);
    tween($('[data-meter-v]', calc), filled, C.kc);
    $('[data-gauge]', calc).setAttribute('aria-label', sp(`Součet stropů ${C.kc(sum)}, strop programu ${C.kc(cap)}.`));
    // rozsah
    const sc = $('[data-scope]', calc);
    sc.hidden = !(pv.zatepleni && !pv.nic && (o.navrhKomplexni || o.komplexni));
    $$('[data-rozsah] button', calc).forEach((b) => b.setAttribute('aria-pressed', (b.dataset.v === 'ano') === o.komplexni));
    sc.classList.toggle('on', o.komplexni);
    // zprávy
    const msgs = $('[data-msgs]', calc), list = pv.nic ? [] : o.zpravy.slice();
    if (batNote && op.fve) list.push({ kod: 'baterie', text: C.TEXT.baterie });
    if (o.komplexni && S.topeni === 'uhli') list.push({ kod: 'uhli', text: C.TEXT.uhli });
    msgs.innerHTML = '';
    list.forEach((z) => {
      const p = document.createElement('p'); p.className = 'warn'; p.textContent = z.text;
      if (z.kod === 'pamatka') { const a = document.createElement('a'); a.href = 'tel:+420778511166'; a.className = 'nzu-link'; a.style.marginLeft = '6px'; a.textContent = '+420 778 511 166'; p.appendChild(a); }
      msgs.appendChild(p);
    });
  }

  function renderMix(o) {
    const rz = $('[data-rozpad]', calc); if (!rz) return;
    const items = o.polozky.filter((p) => p.strop > 0);
    rz.hidden = !items.length;
    if (!items.length) return;
    const tot = o.stropOpatreni || 1;
    const col = (id) => PALETA[items.findIndex((p) => p.id === id) % PALETA.length];
    $('[data-stack]', rz).innerHTML = items.map((p) => `<i style="width:${((p.strop / tot) * 100).toFixed(2)}%;background:${col(p.id)}" title="${p.nazev}"></i>`).join('')
      + (o.omezenoProgramem ? `<b class="ob-cut" style="left:${((o.stropProgramu / tot) * 100).toFixed(2)}%"></b>` : '');
    const rows = items.map((p) => `<li><i style="background:${col(p.id)}"></i><span>${p.nazev}${p.vypocet ? `<small>${p.vypocet}</small>` : ''}</span><b>${C.kc(p.strop)}</b></li>`);
    rows.push(`<li class="sum"><span>Součet stropů</span><b>${C.kc(o.stropOpatreni)}</b></li>`);
    if (o.omezenoProgramem) rows.push(`<li class="cap"><span>Strop programu (${o.komplexni ? 'celková renovace' : 'dílčí oprava'})</span><b>${C.kc(o.stropProgramu)}</b></li>`);
    if (o.cenaRealizace) rows.push(`<li class="cap"><span>Cena podle nabídky</span><b>${C.kc(o.cenaRealizace)}</b></li>`);
    rows.push(`<li class="tot"><span>Úvěr bez úroku</span><b>${C.kc(o.uver)}</b></li>`);
    $('[data-mix]', rz).innerHTML = rows.join('');
  }

  let resultTimer = null, lastResultKey = '', liveTimer = null;
  function renderCalc() {
    if (!calc) return;
    const inp = input(), o = C.nzuCalc(inp);
    lastIn = inp; lastOut = o;
    renderBuilder(o);
    // doba
    const rd = $('[data-c-in="doba"]', calc);
    if (rd) { rd.max = o.maxDoba; setRange(rd, o.doba); rd.setAttribute('aria-valuetext', lets(o.doba)); }
    setT('[data-c-out="doba"]', lets(o.doba), calc); setT('[data-c-out="dobaMax"]', lets(o.maxDoba), calc);
    // výsledek
    const res = $('[data-res]', calc); res.classList.toggle('dim', o.podMinimem);
    tweenAll('[data-o="uver"]', o.uver, C.kc);
    tweenAll('[data-o="splatka"]', o.splatka, C.kc);
    tweenAll('[data-o="stat"]', o.urokyStat, C.kc);
    const den = Math.round((o.splatka * 12) / 365);
    $$('[data-o-den]', calc).forEach((e) => { e.textContent = `to je ${C.kc(den)} denně`; e.hidden = o.podMinimem; });
    setT('[data-o="splatkaPop"]', `${lets(o.doba)}, vrátíte ${C.kc(o.uver)}`);
    setT('[data-o="ref"]', C.pct(o.sazbaRef));
    bars($('[data-g-root="calc"]', calc), o);
    renderMix(o);
    // dofinancování
    const df = $('[data-dofin]', calc);
    if (df) {
      df.hidden = !(o.dofinancovani > 0 && !o.podMinimem);
      setT('[data-o="dofin"]', C.kc(o.dofinancovani)); setT('[data-o="dofinSplatka"]', C.kc(o.splatkaDofin)); setT('[data-o="celkem"]', C.kc(o.celkemMesicne));
    }
    // úspora energií
    const ut = $('[data-uspora-txt]');
    if (ut) {
      const show = o.usporaMesicne > 0 && !o.podMinimem;
      ut.hidden = !show;
      if (show) ut.innerHTML = `Na energiích ušetříte podle vašeho odhadu asi <b>${C.kc(o.usporaMesicne)}</b> měsíčně. Z rozpočtu vám tedy reálně ubyde <b>${C.kc(o.cistaZatez)}</b>.`;
    }
    const uo = $('[data-uspora-o]'); if (uo) uo.textContent = Math.round(S.uspora != null ? S.uspora : (o.komplexni ? 30 : 15)) + ' %';
    const ur = $('[data-uspora]'); if (ur && S.uspora == null) setRange(ur, o.komplexni ? 30 : 15);
    // unesu to?
    const un = $('[data-unesu]');
    if (un) {
      const u = !o.podMinimem && C.unesu(o.celkemMesicne, S.prijem, S.splatky);
      un.hidden = !u;
      if (u) { un.textContent = u.text; const sm = document.createElement('small'); sm.textContent = u.dovetek; un.appendChild(sm); }
    }
    const ma = $('[data-mail-attach]'); if (ma) ma.hidden = !(S.prijem > 0);
    const sn = $('[data-sazba-note]');
    if (sn) sn.innerHTML = S.sazbaOwn > 0 ? `Srovnávám s úvěrem za ${C.pct(S.sazbaOwn)} ročně.` : `Bez vaší sazby srovnávám s referenční sazbou hypotéky <span>${C.pct(REF)}</span> z přehledu sazeb na tomto webu.`;
    // hlášení pro čtečky obrazovky, až se čísla ustálí
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => {
      const lv = $('[data-live]', calc); if (!lv || !animOk) return;
      lv.textContent = sp(o.podMinimem ? `Součet stropů ${C.kc(o.stropOpatreni)}. ${C.TEXT.podMinimem}` : `Půjčíte si ${C.kc(o.uver)} bez úroku, splátka ${C.kc(o.splatka)} měsíčně na ${lets(o.doba)}, stát zaplatí ${C.kc(o.urokyStat)}.`);
    }, 700);
    // GA: výsledek až po tom, co si člověk s kalkulačkou pohrál
    if (started && !o.podMinimem && o.polozky.length) {
      clearTimeout(resultTimer);
      resultTimer = setTimeout(() => {
        const key = [o.uver, o.doba, o.komplexni].join('|');
        if (key !== lastResultKey) { lastResultKey = key; ev('nzu_calc_result', { uver: o.uver, doba: o.doba, rozsah: o.komplexni ? 'komplexni' : 'dilci' }); }
      }, 1500);
    }
  }

  function render() { if (!C) return; renderHero(); renderCalc(); }

  if (C) {
    /* hero */
    const mini = $('[data-mini]');
    if (mini) {
      $$('[data-m-in]', mini).forEach((r) => {
        paint(r);
        r.addEventListener('input', () => {
          if (r.dataset.mIn === 'castka') S.castka = +r.value; else S.dobaHero = +r.value;
          renderHero();
        });
      });
    }
    if (calc && svg) {
      buildList(); buildLabels();
      /* Tenké části (střecha, strop, podlaha, fasáda, žaluzie) dostanou širší neviditelnou plochu pro prst. */
      ['strecha', 'strop', 'zemina', 'stena', 'stineni'].forEach((id) => $$(`[data-part="${id}"] .f`, svg).forEach((f) => {
        const h = f.cloneNode(); h.setAttribute('class', 'hit' + (f.classList.contains('up') ? ' up' : '')); f.parentNode.insertBefore(h, f.parentNode.firstChild);
      }));
      odhad(true);
      applyPreset('babicka');
      placeHouse();
      const touch = () => { start('dum'); batNote = false; };
      /* krok 1 */
      $$('[data-preset]', calc).forEach((b) => b.addEventListener('click', () => { start('dum'); applyPreset(b.dataset.preset); placeHouse(); render(); }));
      const pl = $('[data-plocha]', calc);
      paint(pl);
      pl.addEventListener('input', () => {
        touch(); S.plocha = +pl.value; paint(pl);
        setT('[data-o-plocha]', m2(S.plocha), calc); pl.setAttribute('aria-valuetext', sp(m2(S.plocha)));
        odhad(true); render();
      });
      $$('[data-podlazi] button', calc).forEach((b) => b.addEventListener('click', () => { touch(); S.podlazi = +b.dataset.v; odhad(true); placeHouse(); render(); }));
      $$('[data-rok] button', calc).forEach((b) => b.addEventListener('click', () => { touch(); S.rok = b.dataset.v; render(); }));
      $$('[data-topeni] button', calc).forEach((b) => b.addEventListener('click', () => {
        touch();
        const was = S.topeni; S.topeni = S.topeni === b.dataset.v ? null : b.dataset.v;
        if (S.topeni === 'tc') S.hotovo.add('tc'); else if (was === 'tc') S.hotovo.delete('tc');
        render();
      }));
      $$('[data-hotovo] button', calc).forEach((b) => b.addEventListener('click', () => {
        touch(); const v = b.dataset.v; if (S.hotovo.has(v)) S.hotovo.delete(v); else S.hotovo.add(v); render();
      }));
      $('[data-pamatka]', calc).addEventListener('change', (e) => { touch(); S.pamatka = e.target.checked; render(); });
      /* krok 2: dům a seznam */
      $$('[data-mb]', calc).forEach((b) => b.addEventListener('click', () => toggle(b.dataset.mb)));
      $$('[data-lb]', calc).forEach((b) => b.addEventListener('click', () => toggle(b.dataset.lb)));
      const hint = $('[data-hint]', calc), hint0 = hint.textContent;
      const hover = (id, on) => {
        const lb = $(`[data-lb="${id}"]`, houseB); if (lb) lb.classList.toggle('hov', on);
        $$(`[data-part="${id}"]`, svg).forEach((g) => g.classList.toggle('hov', on));
        if (on) { const d = duvod(id), m = MID[id]; hint.textContent = m.nazev + ': ' + (d ? d.text : M[id].on ? 'klepnutím odeberete' : m.sazba); } else hint.textContent = hint0;
      };
      $$('[data-part]', svg).forEach((g) => {
        const id = g.dataset.part;
        g.addEventListener('click', () => { const d = duvod(id); if (d) { hint.textContent = MID[id].nazev + ': ' + d.text; return; } toggle(id); });
        g.addEventListener('pointerenter', () => hover(id, true)); g.addEventListener('pointerleave', () => hover(id, false));
      });
      $$('[data-lb]', calc).forEach((b) => {
        b.addEventListener('pointerenter', () => hover(b.dataset.lb, true)); b.addEventListener('pointerleave', () => hover(b.dataset.lb, false));
        b.addEventListener('focus', () => hover(b.dataset.lb, true)); b.addEventListener('blur', () => hover(b.dataset.lb, false));
      });
      $$('[data-m]', calc).forEach((li) => {
        const id = li.dataset.m, s = M[id], m = MID[id];
        const q = $('[data-q]', li);
        if (q) {
          q.addEventListener('input', () => { touch(); s.q = +q.value; s.manual = true; paint(q); render(); });
          $$('[data-pm]', li).forEach((b) => b.addEventListener('click', () => {
            touch(); const k = m.krok * (b.dataset.pm === '+' ? 1 : -1);
            s.q = Math.min(m.max, Math.max(m.min, Math.round((s.q + k) / m.krok) * m.krok)); s.manual = true; render();
          }));
        }
        const sv = $('[data-sv]', li); if (sv) sv.addEventListener('change', () => { touch(); s.sv = sv.checked; render(); });
      });
      $('[data-zdroj]', calc).addEventListener('change', (e) => { touch(); M.zdroj.typ = e.target.value; render(); });
      const kwp = $('[data-kwp]', calc), kwh = $('[data-kwh]', calc);
      const fve = (src) => {
        start('dum');
        M.fve.kwp = +kwp.value; M.fve.kwh = +kwh.value;
        // Baterie je povinná, nejméně tolik kWh, kolik je kWp: dorovnat a říct proč (05, kap. 3).
        batNote = M.fve.kwh < M.fve.kwp;
        if (batNote) M.fve.kwh = M.fve.kwp;
        render();
      };
      kwp.addEventListener('input', () => fve('kwp')); kwh.addEventListener('input', () => fve('kwh'));
      $$('[data-rozsah] button', calc).forEach((b) => b.addEventListener('click', () => { touch(); S.komplexni = b.dataset.v === 'ano'; render(); }));
      /* krok 3 */
      const rd = $('[data-c-in="doba"]', calc);
      paint(rd);
      rd.addEventListener('input', () => { start('dum'); S.dobaUser = +rd.value; render(); });
      $('[data-cena]', calc).addEventListener('input', (e) => { start('dum'); S.cena = numIn(e.target); render(); });
      $('[data-sazba]', calc).addEventListener('input', (e) => { const v = numIn(e.target); S.sazbaOwn = v > 0 && v < 30 ? v : null; render(); });
      const en = $('[data-energie]'), us = $('[data-uspora]');
      en.addEventListener('input', () => { S.energie = numIn(en); render(); });
      us.addEventListener('input', () => { S.uspora = +us.value; paint(us); render(); });
      paint(us);
      $('[data-prijem]').addEventListener('input', (e) => { S.prijem = numIn(e.target); render(); });
      $('[data-splatky]').addEventListener('input', (e) => { S.splatky = numIn(e.target); render(); });
      /* doplňkové otázky: na počítači otevřené, na telefonu sbalené */
      if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) $$('[data-det]', calc).forEach((d) => { d.open = true; });
      /* shrnutí do poptávky (přiloží se jen se zaškrtnutím) */
      window.MM_summary = () => (lastOut ? C.shrnuti(lastIn, lastOut, true) : '');
    }
    render();
    animOk = true;

    /* lepicí lišta se souhrnem */
    const sum = $('[data-sum]'), tiles = calc && $('.nzu-tiles', calc), konec = $('#konec');
    if (sum && tiles && 'IntersectionObserver' in window) {
      let tilesIn = true, endIn = false;
      const vis = () => { sum.hidden = !started || tilesIn || endIn || !lastOut || lastOut.podMinimem; document.body.classList.toggle('sum-on', !sum.hidden); };
      new IntersectionObserver(([e]) => { tilesIn = e.isIntersecting; vis(); }).observe(tiles);
      if (konec) new IntersectionObserver(([e]) => { endIn = e.isIntersecting; vis(); }).observe(konec);
      document.addEventListener('input', vis);
      document.addEventListener('click', () => setTimeout(vis, 0));
    }
  }

  /* ================= Dům s body ================= */
  const house = $('[data-house]');
  if (house) {
    const card = $('[data-pt-card]', house);
    const pick = (k) => {
      $$('[data-pt]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pt === k));
      const li = $(`[data-pt-li="${k}"] span`);
      if (li && card) card.innerHTML = li.innerHTML;
    };
    $$('[data-pt]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.pt)));
  }

  /* ================= Poptávky ================= */
  const segmentDialog = (f) => {
    const dum = (f.elements.dum_na && f.elements.dum_na.value) || '', co = (f.elements.co_udelat && f.elements.co_udelat.value) || '';
    const u = ss.get('mm-nzu-utm') || {};
    if (dum === 'na firmu') return 'firma';
    if (dum === 'teprve kupuji') return 'kupuje';
    if (u.partner) return 'partner';
    if (page === 'babicka') return 'babicka';
    if (co === 'celý dům') return 'komplexni';
    if (co && co !== 'ještě nevím') return 'dilci';
    if (started && lastOut) return lastOut.komplexni ? 'komplexni' : 'dilci';
    return '';
  };
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (!(f instanceof HTMLFormElement)) return;
    if (f.closest('#kontakt-okno')) {
      const t = f.elements.tema;
      if (t && t.value !== 'nzu') { hid(f, 'predmet', t.value); t.value = 'nzu'; }
      const predmet = (f.querySelector('[name=predmet]') || {}).value || '';
      hid(f, 'typ', /seminář pro firmu/.test(predmet) ? 'nzu-firma' : 'nzu-dotaz');
      hid(f, 'segment', segmentDialog(f));
      putUtm(f);
    } else if (f.matches('[data-nzu-mail]')) {
      if (C && lastOut) f.elements.vypocet.value = C.shrnuti(lastIn, lastOut, false);
      hid(f, 'segment', lastIn && lastIn.rezim === 'dum' ? (lastOut.komplexni ? 'komplexni' : 'dilci') : '');
      putUtm(f);
    }
  }, true);
  // Úspěšné odeslání (ui.js přidá třídě formuláře „sent“): událost a zapamatovaný kontakt pro tichou poptávku.
  $$('#kontakt-okno form, form[data-nzu-mail]').forEach((f) => {
    new MutationObserver(() => {
      if (!f.classList.contains('sent') || f.dataset.counted) return;
      f.dataset.counted = '1';
      const email = (f.elements.email && f.elements.email.value) || '', tel = (f.elements.telefon && f.elements.telefon.value) || '';
      if (email || tel) ss.set('mm-nzu-kontakt', { email, telefon: tel });
      if (f.matches('[data-nzu-mail]')) {
        ev('nzu_email_vypocet', { uver: lastOut ? lastOut.uver : 0 });
        // E-mail s výpočtem návštěvníkovi. Poptávka už odešla do Aidvisory; když tohle selže, nic se neztratí.
        if (LIVE && email && lastOut && !lastOut.podMinimem) {
          const HM = { fasada: 'stena', tc: 'zdroj' };
          const d = lastIn.dum || {};
          fetch(MAIL_API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
            email, uver: lastOut.uver, doba: lastOut.doba, sazba: lastOut.sazbaRef, dofin: lastOut.dofinancovani || 0,
            opatreni: (lastOut.polozky || []).map((x) => x.nazev).join(', '),
            vstup: { komplexni: !!lastIn.komplexni, doba: lastOut.doba, sazbaRef: lastOut.sazbaRef, cenaRealizace: lastIn.cenaRealizace || undefined, opatreni: lastIn.opatreni },
            dum: { plocha: d.plocha, podlazi: d.podlazi, rok: d.rok, topeni: d.topeni, hotovo: (d.hotovo || []).map((x) => HM[x] || x) },
          }) }).catch(() => {});
        }
      }
      else ev('nzu_dotaz_odeslan', { segment: (f.elements.segment && f.elements.segment.value) || '' });
    }).observe(f, { attributes: true, attributeFilter: ['class'] });
    f.addEventListener('reset', () => { delete f.dataset.counted; });
  });

  const LIVE = /(^|\.)marek-marek\.cz$/.test(location.hostname);
  const MAIL_API = 'https://osobni-web-finance.vercel.app/api/nzu-vypocet';
  const misto = (el) => { const m = el.closest('[data-misto]'); if (m) return m.dataset.misto; if (el.closest('dialog')) return 'dialog'; if (el.closest('.nav, .mobile-menu')) return 'menu'; if (el.closest('.foot')) return 'paticka'; if (el.closest('.callbar')) return 'lista'; const s = el.closest('section[id]'); return s ? s.id : 'jinde'; };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (/aidvisora\.cz\/rezervace|^\/rezervace\//.test(href)) {
      ev('nzu_rezervace_klik', { misto: misto(a) });
      // Tichá poptávka s výpočtem jen tehdy, když už člověk dal e-mail nebo telefon (07, kap. 3).
      const k = ss.get('mm-nzu-kontakt');
      if (k && LIVE && typeof window.MM_sendLead === 'function') {
        const f = document.createElement('form');
        const add = (n, v) => { if (v) { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.appendChild(i); } };
        add('tema', 'nzu'); add('typ', 'nzu-rezervace-klik'); add('email', k.email); add('telefon', k.telefon);
        add('vypocet', C && lastOut ? C.shrnuti(lastIn, lastOut, false) : '');
        const u = ss.get('mm-nzu-utm') || {}; UTM_KEYS.forEach((n) => add(n, u[n]));
        window.MM_sendLead(f).catch(() => {});
      }
    } else if (/^tel:/.test(href)) ev('nzu_tel_klik', { misto: misto(a) });
  }, true);

  /* FAQ: které otázky lidé otevírají */
  $$('[data-faq] details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) ev('nzu_faq_open', { otazka: $('summary', d).textContent.trim().slice(0, 100) }); }));
})();
