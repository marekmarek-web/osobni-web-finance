/* Nová zelená úsporám: rozhraní kalkulačky, hero mini výpočet, infografika, dům s body,
   pole poptávek, UTM a události GA4 (jen se souhlasem s cookies). Výpočet je v nzu-calc.js. */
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
    rezim: 'rychle', castka: 1000000, dobaUser: null, sazbaOwn: null,
    komplexni: false, n25: false, pamatka: false, cena: null,
    energie: null, uspora: null, prijem: null, splatky: null,
  };
  let lastIn = null, lastOut = null, started = false;

  const numIn = (el) => { if (!el) return null; const v = String(el.value).replace(/[\s ]/g, '').replace(',', '.'); if (v === '') return null; const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; };
  const paint = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
  const setRange = (r, v) => { if (!r) return; r.value = v; paint(r); };
  const lets = (n) => n + ' ' + (n === 1 ? 'rok' : n >= 2 && n <= 4 ? 'roky' : 'let');
  const setT = (sel, txt, root = document) => $$(sel, root).forEach((e) => { e.textContent = txt; });
  const start = (rezim) => { if (!started) { started = true; ev('nzu_calc_start', { rezim }); } };
  const sazba = () => (S.sazbaOwn > 0 ? S.sazbaOwn : REF);

  function opatreni() {
    const op = { svepomoc: {} };
    $$('[data-card]').forEach((c) => {
      const k = c.dataset.card, on = $('[data-on]', c).checked;
      if (!on) return;
      if (k === 'zdroj') op.zdroj = $('[data-zdroj]', c).value;
      else if (k === 'fve') op.fve = { kwp: +$('[data-kwp]', c).value, kwh: +$('[data-kwh]', c).value };
      else if (['voda', 'vzt', 'odpadniVoda', 'destovka', 'sedaVoda'].includes(k)) op[k] = true;
      else op[k] = numIn($(`[data-m2="${k}"]`, c)) || 0;
      const sv = $('[data-svepomoc]', c); if (sv && sv.checked) op.svepomoc[k] = true;
    });
    return op;
  }

  function input(rezim) {
    const base = { sazbaRef: sazba(), doba: S.dobaUser };
    if (rezim === 'rychle') return Object.assign(base, { rezim: 'rychle', castka: S.castka });
    return Object.assign(base, {
      rezim: 'dum', opatreni: opatreni(), komplexni: S.komplexni, nizsiPrijemZastava: S.komplexni && S.n25, pamatka: S.pamatka,
      cenaRealizace: S.cena, energieRocne: S.energie, usporaProcent: S.uspora, prijem: S.prijem, splatky: S.splatky,
    });
  }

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
    const o = C.nzuCalc({ rezim: 'rychle', castka: S.castka, doba: S.dobaUser, sazbaRef: sazba() });
    if (mini) {
      setT('[data-m="castka"]', C.kc(o.uver), mini); setT('[data-m="doba"]', lets(o.doba), mini); setT('[data-m="dobaMax"]', lets(o.maxDoba), mini);
      setT('[data-m="splatka"]', C.kc(o.splatka), mini); setT('[data-m="vratim"]', C.kc(o.uver), mini); setT('[data-m="stat"]', C.kc(o.urokyStat), mini);
      setT('[data-m="ref"]', C.pct(sazba()), mini);
      const rc = $('[data-m-in="castka"]', mini), rd = $('[data-m-in="doba"]', mini);
      if (rc) { if (+rc.value !== S.castka) setRange(rc, S.castka); rc.setAttribute('aria-valuetext', C.kc(S.castka).replace(/ /g, ' ')); }
      if (rd) { rd.max = o.maxDoba; setRange(rd, o.doba); rd.setAttribute('aria-valuetext', lets(o.doba)); }
    }
    const ig = $('[data-g-root="ig"]');
    if (ig) { bars(ig, o); setT('[data-g="rozdil"]', C.kc(o.rozdilMesicne)); setT('[data-g="doba"]', lets(o.doba)); }
  }

  const calc = $('[data-calc]');
  let resultTimer = null, lastResultKey = '';
  function renderCalc() {
    if (!calc) return;
    const inp = input(S.rezim), o = C.nzuCalc(inp);
    lastIn = inp; lastOut = o;
    const dum = S.rezim === 'dum';
    // ovládání doby
    const rd = $('[data-c-in="doba"]', calc);
    if (rd) { rd.max = o.maxDoba; setRange(rd, o.doba); rd.setAttribute('aria-valuetext', lets(o.doba)); }
    setT('[data-c-out="doba"]', lets(o.doba), calc); setT('[data-c-out="dobaMax"]', lets(o.maxDoba), calc);
    const rc = $('[data-c-in="castka"]', calc);
    if (rc) { if (+rc.value !== S.castka) setRange(rc, S.castka); rc.setAttribute('aria-valuetext', C.kc(S.castka).replace(/ /g, ' ')); }
    setT('[data-c-out="castka"]', C.kc(S.castka), calc);
    const st4 = $('[data-step4]', calc); if (st4) st4.hidden = !dum;
    // zprávy
    const msgs = $('[data-msgs]', calc);
    const list = o.zpravy.slice();
    if (dum && o.navrhKomplexni && o.omezenoProgramem) list.push({ kod: 'prepnout', text: 'Celková renovace má strop 2 000 000 Kč.' });
    msgs.innerHTML = '';
    list.forEach((z) => {
      const p = document.createElement('p'); p.className = 'warn'; p.textContent = z.text;
      if (z.kod === 'prepnout') { const b = document.createElement('button'); b.type = 'button'; b.className = 'nzu-link'; b.textContent = 'Přepnout na celkovou renovaci'; b.addEventListener('click', () => setRozsah(true)); p.appendChild(b); }
      if (z.kod === 'pamatka') { const a = document.createElement('a'); a.href = 'tel:+420778511166'; a.className = 'nzu-link'; a.style.marginLeft = '6px'; a.textContent = '+420 778 511 166'; p.appendChild(a); }
      msgs.appendChild(p);
    });
    // návrh celkové renovace v kroku 2
    const nv = $('[data-navrh]', calc); if (nv) nv.hidden = !(dum && o.navrhKomplexni);
    
    // výsledek
    const res = $('[data-res]', calc); res.classList.toggle('dim', o.podMinimem);
    setT('[data-o="uver"]', C.kc(o.uver));
    setT('[data-o="splatka"]', C.kc(o.splatka));
    setT('[data-o="splatkaPop"]', `${lets(o.doba)}, vrátíte ${C.kc(o.uver)}`);
    setT('[data-o="stat"]', C.kc(o.urokyStat));
    setT('[data-o="ref"]', C.pct(o.sazbaRef));
    bars($('[data-g-root="calc"]', calc), o);
    // rozpad po opatřeních
    const rz = $('[data-rozpad]', calc);
    if (rz) {
      rz.hidden = !(dum && o.polozky.length);
      if (!rz.hidden) {
        const rows = o.polozky.map((p) => `<tr><td>${p.nazev}</td><td>${p.vypocet}</td><td>${C.fmt(p.strop)}</td></tr>`).join('');
        const extra = [];
        extra.push(`<tr><td><b>Součet stropů</b></td><td></td><td><b>${C.fmt(o.stropOpatreni)}</b></td></tr>`);
        if (o.omezenoProgramem) extra.push(`<tr><td>Strop programu (${o.komplexni ? 'celková renovace' : 'dílčí oprava'})</td><td></td><td>${C.fmt(o.stropProgramu)}</td></tr>`);
        if (o.cenaRealizace) extra.push(`<tr><td>Cena podle nabídky</td><td></td><td>${C.fmt(o.cenaRealizace)}</td></tr>`);
        extra.push(`<tr><td><b>Úvěr bez úroku</b></td><td></td><td><b>${C.kc(o.uver)}</b></td></tr>`);
        $('[data-rozpad-t]', rz).innerHTML = `<table><thead><tr><th>Opatření</th><th>Výpočet</th><th>Strop, Kč</th></tr></thead><tbody>${rows}${extra.join('')}</tbody></table>`;
      }
    }
    // dofinancování
    const df = $('[data-dofin]', calc);
    if (df) {
      df.hidden = !(dum && o.dofinancovani > 0 && !o.podMinimem);
      setT('[data-o="dofin"]', C.kc(o.dofinancovani)); setT('[data-o="dofinSplatka"]', C.kc(o.splatkaDofin)); setT('[data-o="celkem"]', C.kc(o.celkemMesicne));
    }
    // úspora energií
    const ut = $('[data-uspora-txt]');
    if (ut) {
      const show = o.usporaMesicne > 0 && !o.podMinimem;
      ut.hidden = !show;
      if (show) ut.innerHTML = `Na energiích ušetříte podle vašeho odhadu asi <b>${C.kc(o.usporaMesicne)}</b> měsíčně. Z rozpočtu vám tedy reálně ubyde <b>${C.kc(o.cistaZatez)}</b>.`;
    }
    const uo = $('[data-uspora-o]'); if (uo) uo.textContent = Math.round(S.uspora != null ? S.uspora : (S.komplexni && dum ? 30 : 15)) + ' %';
    const ur = $('[data-uspora]'); if (ur && S.uspora == null) setRange(ur, S.komplexni && dum ? 30 : 15);
    // unesu to?
    const un = $('[data-unesu]');
    if (un) {
      const u = !o.podMinimem && C.unesu(o.celkemMesicne, S.prijem, S.splatky);
      un.hidden = !u;
      if (u) { un.textContent = u.text; const sm = document.createElement('small'); sm.textContent = u.dovetek; un.appendChild(sm); }
    }
    const ma = $('[data-mail-attach]'); if (ma) ma.hidden = !(S.prijem > 0);
    // poznámka ke srovnávací sazbě
    const sn = $('[data-sazba-note]');
    if (sn) sn.innerHTML = S.sazbaOwn > 0 ? `Srovnávám s úvěrem za ${C.pct(S.sazbaOwn)} ročně.` : `Bez vaší sazby srovnávám s referenční sazbou hypotéky <span>${C.pct(REF)}</span> z přehledu sazeb na tomto webu.`;
    // GA: výsledek v režimu podle domu
    if (dum && !o.podMinimem && o.polozky.length) {
      clearTimeout(resultTimer);
      resultTimer = setTimeout(() => {
        const key = [o.uver, o.doba, o.komplexni].join('|');
        if (key !== lastResultKey) { lastResultKey = key; ev('nzu_calc_result', { uver: o.uver, doba: o.doba, rozsah: o.komplexni ? 'komplexni' : 'dilci' }); }
      }, 1500);
    }
  }

  function render() { if (!C) return; renderHero(); renderCalc(); }

  function setRezim(r) {
    S.rezim = r;
    if (!calc) return;
    $$('[data-mode] button', calc).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === r));
    $$('[data-pane]', calc).forEach((p) => { p.hidden = p.dataset.pane !== r; });
  }
  function setRozsah(kompl) {
    S.komplexni = kompl;
    $$('[data-rozsah] button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.v === 'ano') === kompl));
    render();
  }

  if (C) {
    /* hero */
    const mini = $('[data-mini]');
    if (mini) {
      $$('[data-m-in]', mini).forEach((r) => {
        paint(r);
        r.addEventListener('input', () => {
          start('rychle');
          if (r.dataset.mIn === 'castka') S.castka = +r.value; else S.dobaUser = +r.value;
          if (S.rezim !== 'rychle') setRezim('rychle');
          render();
        });
      });
    }
    if (calc) {
      $$('[data-mode] button', calc).forEach((b) => b.addEventListener('click', () => { setRezim(b.dataset.v); render(); }));
      $$('[data-c-in]', calc).forEach((r) => {
        paint(r);
        r.addEventListener('input', () => { start(S.rezim); if (r.dataset.cIn === 'castka') S.castka = +r.value; else S.dobaUser = +r.value; render(); });
      });
      /* karty opatření */
      const syncCards = () => {
        const okna = $('[data-card="okna"] [data-on]', calc).checked, stena = $('[data-card="stena"] [data-on]', calc).checked;
        const st = $('[data-card="stineni"]', calc), stOn = $('[data-on]', st);
        stOn.disabled = !(okna || stena);
        if (stOn.disabled && stOn.checked) stOn.checked = false;
        st.classList.toggle('off', stOn.disabled);
        $$('[data-card]', calc).forEach((c) => { const on = $('[data-on]', c).checked; c.classList.toggle('on', on); const b = $('.nzu-card-b', c); if (b) b.hidden = !on; });
      };
      $$('[data-card] [data-on]', calc).forEach((cb) => cb.addEventListener('change', () => { start('dum'); syncCards(); render(); }));
      $$('[data-m2], [data-zdroj], [data-svepomoc]', calc).forEach((i) => { i.addEventListener('input', render); i.addEventListener('change', render); });
      const oks = $('[data-okna-ks]', calc), oksBox = $('[data-okna-ks-box]', calc), oksIn = $('[data-okna-ks-in]', calc), oknaM2 = $('[data-m2="okna"]', calc);
      const syncOkna = () => { if (oks.checked) { oknaM2.value = String(Math.round((numIn(oksIn) || 0) * 2)); } oknaM2.readOnly = oks.checked; oksBox.hidden = !oks.checked; render(); };
      oks.addEventListener('change', syncOkna); oksIn.addEventListener('input', syncOkna);
      const kwp = $('[data-kwp]', calc), kwh = $('[data-kwh]', calc);
      const syncFve = () => {
        const dorovnano = +kwh.value < +kwp.value;
        if (dorovnano) setRange(kwh, kwp.value);
        paint(kwp); paint(kwh);
        const d = (v) => String(v).replace('.', ',');
        setT('[data-kwpo]', d(kwp.value) + ' kWp', calc); setT('[data-kwho]', d(kwh.value) + ' kWh', calc);
        kwp.setAttribute('aria-valuetext', d(kwp.value) + ' kWp'); kwh.setAttribute('aria-valuetext', d(kwh.value) + ' kWh');
        render();
        // Baterie se sama dorovnala na výkon panelů: ukázat proč (05, kap. 3).
        if (dorovnano && $('[data-card="fve"] [data-on]', calc).checked) { const p = document.createElement('p'); p.className = 'warn'; p.textContent = C.TEXT.baterie; $('[data-msgs]', calc).appendChild(p); }
      };
      kwp.addEventListener('input', syncFve); kwh.addEventListener('input', syncFve);
      syncFve();
      /* odhad z velikosti domu */
      const ob = $('[data-odhad-btn]', calc), obx = $('[data-odhad]', calc);
      ob.addEventListener('click', () => { const o = obx.hidden; obx.hidden = !o; ob.setAttribute('aria-expanded', o); });
      $('[data-odhad-go]', calc).addEventListener('click', () => {
        const e = C.odhadPloch(numIn($('[data-odhad-plocha]', calc)) || 0, numIn($('[data-odhad-podlazi]', calc)) || 1);
        ['stena', 'okna', 'strop', 'zemina'].forEach((k) => { const c = $(`[data-card="${k}"]`, calc); $('[data-on]', c).checked = e[k] > 0; $(`[data-m2="${k}"]`, c).value = e[k]; });
        if (oks.checked) { oks.checked = false; syncOkna(); }
        $('[data-odhad-note]', calc).hidden = false;
        start('dum'); syncCards(); render();
      });
      /* rozsah, 25 let, památka, cena */
      $$('[data-rozsah] button', calc).forEach((b) => b.addEventListener('click', () => setRozsah(b.dataset.v === 'ano')));
      $('[data-navrh-go]', calc).addEventListener('click', () => setRozsah(true));
      
      $('[data-pamatka]', calc).addEventListener('change', (e) => { S.pamatka = e.target.checked; render(); });
      $('[data-cena]', calc).addEventListener('input', (e) => { S.cena = numIn(e.target); render(); });
      $('[data-sazba]', calc).addEventListener('input', (e) => { const v = numIn(e.target); S.sazbaOwn = v > 0 && v < 30 ? v : null; render(); });
      const en = $('[data-energie]'), us = $('[data-uspora]');
      en.addEventListener('input', () => { S.energie = numIn(en); render(); });
      us.addEventListener('input', () => { S.uspora = +us.value; paint(us); render(); });
      paint(us);
      $('[data-prijem]').addEventListener('input', (e) => { S.prijem = numIn(e.target); render(); });
      $('[data-splatky]').addEventListener('input', (e) => { S.splatky = numIn(e.target); render(); });
      syncCards();
      /* shrnutí do poptávky (přiloží se jen se zaškrtnutím) */
      window.MM_summary = () => (lastOut ? C.shrnuti(lastIn, lastOut, true) : '');
    }
    render();

    /* lepicí lišta se souhrnem */
    const sum = $('[data-sum]'), tiles = calc && $('.nzu-tiles', calc), konec = $('#konec');
    if (sum && tiles && 'IntersectionObserver' in window) {
      let tilesIn = true, endIn = false;
      const vis = () => { sum.hidden = !started || tilesIn || endIn; document.body.classList.toggle('sum-on', !sum.hidden); };
      new IntersectionObserver(([e]) => { tilesIn = e.isIntersecting; vis(); }).observe(tiles);
      if (konec) new IntersectionObserver(([e]) => { endIn = e.isIntersecting; vis(); }).observe(konec);
      document.addEventListener('input', vis);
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
    if (lastIn && lastIn.rezim === 'dum') return lastOut && lastOut.komplexni ? 'komplexni' : 'dilci';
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
          fetch(MAIL_API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
            email, uver: lastOut.uver, doba: lastOut.doba, sazba: lastOut.sazbaRef, dofin: lastOut.dofinancovani || 0,
            opatreni: (lastOut.polozky || []).map((x) => x.nazev).join(', '),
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
