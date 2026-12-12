/* Sdílená sada výpočtových stránek (MM_KIT): české formátování čísel a SVG grafy kreslené na skutečnou šířku.
   Vytaženo beze změny z průvodce cíli, aby ji průvodce i /fa/ používaly společně. Bez knihoven, nic neukládá. */
(function () {
  'use strict';
  const nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
  const num = (v) => nf.format(Math.round(v));
  const kc = (v) => num(v) + ' Kč';
  const short = (v) => {
    const a = Math.abs(v);
    if (a >= 1e6) return (v / 1e6).toLocaleString('cs-CZ', { maximumFractionDigits: a >= 1e7 ? 0 : 1 }) + ' mil.';
    if (a >= 1e3) return nf.format(v / 1e3) + ' tis.';
    return nf.format(v);
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = { ink: '#16181D', gold: '#F6B91A', mark: '#C98A00', pine: '#0B7A5B', stone: '#A39E90', track: '#ECE8DE', soft: '#FBE7AE' };
  const yrsTxt = (n) => n + (n === 1 ? ' rok' : n > 1 && n < 5 ? ' roky' : ' let');

  /* --- Grafy: každá stránka si založí hostitele, ten kreslí na skutečnou šířku a překreslí při změně šířky --- */
  function chartHost() {
    const charts = new Map();
    function draw(el) { const b = charts.get(el); if (!b) return; const W = Math.floor(el.clientWidth); el._w = W; if (!W) return; el.innerHTML = b(W, el); }
    const ro = 'ResizeObserver' in window ? new ResizeObserver((es) => es.forEach((e) => { const el = e.target; if (Math.floor(el.clientWidth) !== el._w) draw(el); })) : null;
    function mount(els, builder) { els.forEach((el) => { if (!charts.has(el) && ro) ro.observe(el); charts.set(el, builder); draw(el); }); }
    function gc() { charts.forEach((b, el) => { if (!el.isConnected) { charts.delete(el); if (ro) ro.unobserve(el); } }); }
    return { mount, gc };
  }

  function hbars(W, rows, max, title) {
    max = max || 1;
    let y = 0, s = '';
    rows.forEach((r) => {
      const lab = r.short && W < 460 ? r.short : r.label;
      s += `<text x="0" y="${y + 14}" class="pv-tl">${esc(lab)}</text>`;
      if (r.value) s += `<text x="${W}" y="${y + 14}" text-anchor="end" class="pv-tv">${esc(r.value)}</text>`;
      const by = y + 24, bh = 16;
      s += `<rect x="0" y="${by}" width="${W}" height="${bh}" rx="8" fill="${COL.track}"/>`;
      const parts = r.parts.filter((p) => p.v > 0);
      let x = 0;
      parts.forEach((p, i) => {
        const w = Math.min(W - x, (p.v / max) * W);
        if (w < 0.5) return;
        const ww = Math.max(1, w - (i < parts.length - 1 ? 2 : 0));
        s += `<rect x="${x.toFixed(1)}" y="${by}" width="${ww.toFixed(1)}" height="${bh}" rx="${Math.min(8, ww / 2).toFixed(1)}" fill="${p.c}"><title>${esc(p.t || p.n + ': ' + kc(p.v))}</title></rect>`;
        x += w;
      });
      let extra = 0;
      if (r.range) {
        const a = clamp((r.range[0] / max) * W, 1, W - 1), b = clamp((r.range[1] / max) * W, 1, W - 1), ry = by + bh + 8;
        s += `<path d="M${a.toFixed(1)} ${ry - 5}V${ry}H${b.toFixed(1)}V${ry - 5}" fill="none" stroke="${COL.ink}" stroke-width="1.5" stroke-linecap="round"/>`;
        extra = 10;
      }
      if (r.mark != null && r.mark > 0) {
        const mx = clamp((r.mark / max) * W, 1.5, W - 1.5);
        s += `<line x1="${mx.toFixed(1)}" x2="${mx.toFixed(1)}" y1="${by - 5}" y2="${by + bh + 5}" stroke="${COL.ink}" stroke-width="2.5" stroke-linecap="round"/>`;
      }
      if (r.note) { s += `<text x="0" y="${by + bh + extra + 17}" class="pv-tn">${esc(r.note)}</text>`; extra += 20; }
      y = by + bh + extra + 22;
    });
    y -= 10;
    return `<svg width="${W}" height="${y}" viewBox="0 0 ${W} ${y}" role="img" aria-label="${esc(title)}">${s}</svg>`;
  }

  /* Výpadek příjmu při nemoci a invaliditě (výstup INSURANCE_COMPUTATION.computeInsurance) jako řádky pro hbars. */
  const lifeRows = (l) => l.chartData.map((x, i) => ({ label: i === 0 ? 'Nemoc (pracovní neschopnost)' : 'Invalidita', short: i === 0 ? 'Nemoc' : null, value: 'chybí ' + kc(x.chybi), parts: [{ n: 'Odhad od státu', v: Math.min(x.stat, x.prijem + x.chybi), c: COL.ink }, { n: 'Chybí', v: x.chybi, c: COL.mark }] }));
  const lifeMax = (l) => Math.max(...l.chartData.map((x) => x.stat + x.chybi), 1);

  /* Výpis a tabulka orientačního krytí: stejné texty v průvodci i v /fa/. */
  const lifeList = (l) => `<div class="resrow"><div><b>Úmrtí</b><span>Závazky a zabezpečení rodiny minus rezervy</span></div><strong>${kc(l.deathCoverage)}</strong></div>
      <div class="resrow hi"><div><b>Invalidita</b><span>Renta ${kc(l.gapD3Renta)} měsíčně</span></div><strong>${kc(l.capitalD3)}</strong></div>
      <div class="resrow"><div><b>Pracovní neschopnost</b><span>Denní dávka</span></div><strong>${kc(l.pnDailyNeed)}<small> / den</small></strong></div>`;
  const lifeTable = (l) => table(['Situace', 'Příjem', 'Od státu', 'Chybí'], l.chartData.map((x, i) => [i ? 'Invalidita' : 'Nemoc', kc(x.prijem), kc(x.stat), kc(x.chybi)])) +
      table(['Orientační krytí', 'Částka'], [['Úmrtí', kc(l.deathCoverage)], ['Invalidita', kc(l.capitalD3)], ['Pracovní neschopnost, denně', kc(l.pnDailyNeed)], ['Trvalé následky úrazu', kc(l.tnBase)]]);

  function nice(max) { if (max <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(max))), m = max / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function lines(W, d, H, el) {
    const small = W < 480;
    H = H || (small ? 220 : 270);
    const m = { t: 16, r: 8, b: 24, l: small ? 40 : 50 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b, n = d.x.length;
    const yMax = nice(Math.max(1, ...d.series.flatMap((s) => s.values)));
    const X = (i) => m.l + (n > 1 ? (i / (n - 1)) * iw : 0);
    const Y = (v) => m.t + ih - (v / yMax) * ih;
    let s = '';
    [0, 0.5, 1].forEach((f) => {
      const y = Y(yMax * f).toFixed(1);
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${f === 0 ? '#C9C4B7' : '#EDEAE1'}" stroke-width="1"/><text x="${m.l - 8}" y="${+y + 4}" text-anchor="end" class="pv-ax">${short(yMax * f)}</text>`;
    });
    [0, Math.round((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i).forEach((i, k, a) => {
      s += `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="${k === 0 ? 'start' : k === a.length - 1 ? 'end' : 'middle'}" class="pv-ax">${esc(d.x[i])}</text>`;
    });
    const path = (vals) => vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
    d.series.forEach((se) => { if (se.area) s += `<path d="${path(se.values)} L${X(n - 1).toFixed(1)} ${Y(0).toFixed(1)} L${X(0).toFixed(1)} ${Y(0).toFixed(1)} Z" fill="${COL.soft}" opacity=".55"/>`; });
    const labels = [];
    d.series.forEach((se) => {
      s += `<path d="${path(se.values)}" fill="none" stroke="${se.color}" stroke-width="${se.w || 1.6}" stroke-linejoin="round" stroke-linecap="round"${se.dash ? ` stroke-dasharray="${se.dash}"` : ''}/>`;
      const lx = X(n - 1), ly = Y(se.values[n - 1]);
      if (se.dot) s += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6.5" fill="${COL.gold}" stroke="#fff" stroke-width="2.5"/>`;
      if (se.label && (H > 200 || se.bold || se.dash)) labels.push({ t: se.label, y: ly - 11, b: se.bold });
    });
    labels.sort((a, b) => a.y - b.y).forEach((l, i, all) => { if (i && l.y - all[i - 1].y < 15) l.y = all[i - 1].y + 15; l.y = Math.max(12, l.y); s += `<text x="${(X(n - 1) - 10).toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="end" class="pv-ll${l.b ? ' b' : ''}">${esc(l.t)}</text>`; });
    s += `<line class="pv-guide" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="${COL.ink}" stroke-width="1" opacity="0"/>`;
    if (el) el._geo = { l: m.l, iw, n, X, read: d.read };
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.title)}">${s}</svg>`;
  }
  function table(head, rows) {
    return `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  window.MM_KIT = { nf, num, kc, short, clamp, esc, COL, yrsTxt, chartHost, hbars, lifeRows, lifeMax, lifeList, lifeTable, nice, lines, table };
})();
