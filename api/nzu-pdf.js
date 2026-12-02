/**
 * PDF „Váš plán opravy domu" k e-mailu z kalkulačky Nová zelená úsporám.
 * Čistá funkce: dostane knihovny, písma a už spočítaná čísla, vrátí bajty PDF.
 * Žádný volný text od návštěvníka, jen čísla a výčty z kalkulačky.
 */
const INK = '#16181D', SAND = '#F4F1EA', SAND2 = '#EAE6DB', GOLD = '#F6B91A', GOLDSOFT = '#FBE7AE',
  PINE = '#0B7A5B', CLAY = '#A8482A', MUTE = '#5C5E66', LINE = '#E4E0D6', WHITE = '#FFFFFF';
const W = 595.28, H = 841.89, M = 40;
const NB = ' ';
const kc = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'Kč';
const pct = (n) => String(n).replace('.', ',') + NB + '%';

const ROK = { 'do1945': 'postaven do roku 1945', '1946-1979': 'postaven 1946–1979', '1980-2012': 'postaven 1980–2012', '2013-2022': 'postaven 2013–2022' };
const TOPENI = { uhli: 'uhlí', plyn: 'plyn', elektrina: 'elektřina', drevo: 'dřevo nebo pelety', tc: 'tepelné čerpadlo' };

async function nzuPdf({ PDFDocument, rgb, fontkit, fonts, data }) {
  const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const F = {
    reg: await doc.embedFont(fonts.regular, { subset: !!fonts.subset }),
    semi: await doc.embedFont(fonts.semibold, { subset: !!fonts.subset }),
    head: await doc.embedFont(fonts.heading, { subset: true }),
  };
  doc.setTitle('Váš plán opravy domu: úvěr bez úroku');
  doc.setAuthor('Marek Marek');
  doc.setSubject('Orientační výpočet, Nová zelená úsporám');
  doc.setLanguage('cs-CZ');

  let page;
  /* Souřadnice shora (jako na webu), převod na PDF dělají pomocné funkce. */
  const text = (s, x, y, o = {}) => {
    const f = o.font || F.reg, size = o.size || 10;
    let xx = x;
    if (o.align === 'right') xx = x - f.widthOfTextAtSize(s, size);
    if (o.align === 'center') xx = x - f.widthOfTextAtSize(s, size) / 2;
    page.drawText(s, { x: xx, y: H - y - size * 0.76, size, font: f, color: hex(o.color || INK), opacity: o.opacity });
    return f.widthOfTextAtSize(s, size);
  };
  const wrap = (s, f, size, maxW) => {
    const out = []; let line = '';
    s.split(' ').forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (f.widthOfTextAtSize(t, size) > maxW && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line);
    return out;
  };
  const para = (s, x, y, maxW, o = {}) => {
    const f = o.font || F.reg, size = o.size || 10, lh = o.lh || size * 1.45;
    const lines = wrap(s, f, size, maxW);
    lines.forEach((l, i) => text(l, x, y + i * lh, o));
    return y + lines.length * lh;
  };
  const rr = (x, y, w, h, r, o = {}) => {
    r = Math.min(r, w / 2, h / 2);
    const d = `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`;
    page.drawSvgPath(d, { x, y: H - y, color: o.fill ? hex(o.fill) : undefined, borderColor: o.stroke ? hex(o.stroke) : undefined, borderWidth: o.sw || 0, opacity: o.opacity, borderDashArray: o.dash });
  };
  const path = (d, x, y, o = {}) => page.drawSvgPath(d, { x, y: H - y, scale: o.scale || 1, color: o.fill ? hex(o.fill) : undefined, borderColor: o.stroke ? hex(o.stroke) : undefined, borderWidth: o.sw == null ? 0 : o.sw, borderLineCap: 1, borderDashArray: o.dash });
  const dot = (x, y, r, fill) => page.drawCircle({ x, y: H - y, size: r, color: hex(fill) });
  const brand = (y) => {
    const w = text('Marek Marek', M, y, { font: F.head, size: 15 });
    dot(M + w + 3.2, y + 10.4, 1.9, GOLD);
    text('Finanční partner', M, y + 17, { size: 7.5, color: MUTE });
  };
  const foot = (n, tesne) => {
    page.drawLine({ start: { x: M, y: n === 1 ? 44 : 34 }, end: { x: W - M, y: n === 1 ? 44 : 34 }, thickness: 0.6, color: hex(LINE) });
    if (n === 1 && !tesne) text('Orientační výpočet podle pravidel programu Nová zelená úsporám. Není nabídkou úvěru ani příslibem jeho poskytnutí.', M, H - 37, { size: 7, color: MUTE });
    text('marek-marek.cz/nova-zelena-usporam', M, H - 27, { size: 7, color: MUTE });
    text(n + ' / 2', W - M, H - 27, { size: 7, color: MUTE, align: 'right' });
  };

  const d = data;
  const sel = new Set((d.polozky || []).filter((p) => p.strop > 0).map((p) => p.id));
  const hotovo = new Set(d.dum && d.dum.hotovo ? d.dum.hotovo : []);

  /* ───────────── Strana 1 ───────────── */
  page = doc.addPage([W, H]);
  brand(34);
  text('Výpočet ze dne ' + d.datum, W - M, 38, { size: 8.5, color: MUTE, align: 'right' });

  // Úvodní dlaždice s domem
  const hy = 68, hh = 232;
  rr(M, hy, W - 2 * M, hh, 22, { fill: SAND });
  rr(M + 22, hy + 22, 178, 20, 10, { fill: WHITE });
  dot(M + 33, hy + 32, 2.6, GOLD);
  text('Nová zelená úsporám · úvěr bez úroku', M + 41, hy + 27.6, { size: 7.6, font: F.semi });
  text('Váš plán', M + 22, hy + 62, { font: F.head, size: 33 });
  const w2 = text('opravy domu', M + 22, hy + 97, { font: F.head, size: 33 });
  dot(M + 22 + w2 + 5, hy + 121.5, 3.4, GOLD);
  let ty = para(`Půjčíte si ${kc(d.uver)}. Vrátíte ${kc(d.uver)}. Úroky ${kc(d.urokyStat)} za vás zaplatí stát.`, M + 22, hy + 146, 232, { size: 11, lh: 16, color: INK });
  if (d.dum && d.dum.plocha) {
    const bits = [`Dům ${d.dum.plocha}${NB}m²`, d.dum.podlazi === 1 ? '1 podlaží' : '2 podlaží', ROK[d.dum.rok], d.dum.topeni && TOPENI[d.dum.topeni] ? 'topíte: ' + TOPENI[d.dum.topeni] : ''].filter(Boolean);
    para(bits.join(' · '), M + 22, ty + 6, 222, { size: 8.4, color: MUTE, lh: 12 });
  }

  // Dům (řez). Kreslí se v soustavě 240 × 190, vybrané části zlatě.
  const hx = W - M - 262, hy0 = hy + 24;
  const on = (k) => sel.has(k), done = (k) => hotovo.has(k);
  const st = { stroke: INK, sw: 1.5 };
  const fillOf = (k) => (on(k) ? GOLD : done(k) ? '#CFE6DD' : WHITE);
  // zem
  path('M0 172H240', hx, hy0, { stroke: MUTE, sw: 1, dash: [3, 3] });
  // podlaha na terénu
  path('M36 160H196V172H36Z', hx, hy0, { fill: fillOf('zemina'), ...st });
  // stěny (obvod)
  path('M36 84H196V160H36Z', hx, hy0, { fill: WHITE, ...st });
  path('M36 84H46V160H36Z M186 84H196V160H186Z', hx, hy0, { fill: fillOf('stena'), ...st });
  // strop pod půdou
  path('M36 78H196V86H36Z', hx, hy0, { fill: fillOf('strop'), ...st });
  // střecha
  path('M22 80L116 14L210 80H196L116 26L36 80Z', hx, hy0, { fill: fillOf('strecha'), ...st });
  // fotovoltaika na pravé straně střechy
  if (on('fve') || done('fve')) {
    path('M131 30L190 71L182 76L123 35Z', hx, hy0, { fill: on('fve') ? INK : '#CFE6DD', stroke: INK, sw: 1 });
    path('M146 40L138 46M161 51L153 57M176 61L168 67', hx, hy0, { stroke: on('fve') ? GOLD : INK, sw: 0.9 });
  }
  // okna a dveře
  path('M60 102H92V132H60Z M140 102H172V132H140Z', hx, hy0, { fill: fillOf('okna'), ...st });
  path('M76 102V132M60 117H92M156 102V132M140 117H172', hx, hy0, { stroke: INK, sw: 0.9 });
  path('M104 118H128V160H104Z', hx, hy0, { fill: fillOf('okna'), ...st });
  dot(hx + 123, hy0 + 140, 1.3, INK);
  // venkovní stínění
  if (on('stineni')) path('M58 99H94M58 104H94M58 109H94M138 99H174M138 104H174M138 109H174', hx, hy0, { stroke: INK, sw: 1.6 });
  // větrání s rekuperací (půda)
  if (on('vzt') || done('vzt')) { path('M66 52H92V70H66Z', hx, hy0, { fill: fillOf('vzt'), stroke: INK, sw: 1.1 }); path('M79 56A5 5 0 1 0 79.01 56', hx, hy0, { stroke: INK, sw: 0.9 }); }
  // ohřev vody (zásobník)
  if (on('voda')) path('M100 48H112Q114 48 114 50V70H98V50Q98 48 100 48Z', hx, hy0, { fill: GOLD, stroke: INK, sw: 1.1 });
  // tepelné čerpadlo / zdroj tepla venku
  if (on('zdroj') || done('zdroj')) {
    path('M204 138H234V168H204Z', hx, hy0, { fill: fillOf('zdroj'), stroke: INK, sw: 1.3 });
    path('M219 144A9 9 0 1 0 219.01 144', hx, hy0, { stroke: INK, sw: 1 });
    path('M219 149V157M215 153H223', hx, hy0, { stroke: INK, sw: 1 });
    path('M196 150H204', hx, hy0, { stroke: INK, sw: 1.3 });
  }
  // dešťová / šedá voda
  if (on('destovka') || on('sedaVoda')) { path('M4 150H26V170H4Z', hx, hy0, { fill: GOLD, stroke: INK, sw: 1.1 }); path('M26 80V150', hx, hy0, { stroke: INK, sw: 1 }); }
  // zelená střecha
  if (on('zelenaStrecha')) path('M52 60L60 50M66 50L74 40M80 40L88 30', hx, hy0, { stroke: PINE, sw: 1.6 });
  // legenda pod domem
  let lx = hx + 2; const ly = hy0 + 186;
  if (sel.size) { rr(lx, ly, 9, 9, 2.5, { fill: GOLD, stroke: INK, sw: 0.8 }); lx += 13; lx += text('děláte teď', lx, ly + 0.6, { size: 7.4, color: MUTE }) + 12; }
  if (hotovo.size) { rr(lx, ly, 9, 9, 2.5, { fill: '#CFE6DD', stroke: INK, sw: 0.8 }); lx += 13; text('už máte hotové', lx, ly + 0.6, { size: 7.4, color: MUTE }); }

  // Tři hlavní čísla
  const ky = hy + hh + 12, kh = 96, gap = 10, kw = (W - 2 * M - 2 * gap) / 3;
  rr(M, ky, kw, kh, 18, { fill: SAND });
  text('Půjčíte si bez úroku', M + 16, ky + 16, { size: 8.6, color: MUTE });
  text(kc(d.uver), M + 16, ky + 34, { font: F.head, size: 21.5 });
  text(!sel.size ? 'vracíte přesně tolik' : d.komplexni ? 'celková renovace' : 'jednotlivá opatření', M + 16, ky + 68, { size: 8.2, color: MUTE });

  rr(M + kw + gap, ky, kw, kh, 18, { fill: INK });
  text('Splácíte', M + kw + gap + 16, ky + 16, { size: 8.6, color: '#B9BBC2' });
  const sw_ = text(kc(d.splatka), M + kw + gap + 16, ky + 34, { font: F.head, size: 21.5, color: WHITE });
  text('měsíčně', M + kw + gap + 16 + sw_ + 5, ky + 45, { size: 8.6, color: '#B9BBC2' });
  text(`${d.doba} let · asi ${kc(d.splatka * 12 / 365)} denně`, M + kw + gap + 16, ky + 68, { size: 8.2, color: '#B9BBC2' });

  rr(M + 2 * (kw + gap), ky, kw, kh, 18, { fill: WHITE, stroke: LINE, sw: 1 });
  text('Úroky za vás zaplatí stát', M + 2 * (kw + gap) + 16, ky + 16, { size: 8.6, color: MUTE });
  text(kc(d.urokyStat), M + 2 * (kw + gap) + 16, ky + 34, { font: F.head, size: 21.5, color: PINE });
  text(`proti úvěru za ${pct(d.sazbaRef)} ročně`, M + 2 * (kw + gap) + 16, ky + 68, { size: 8.2, color: MUTE });

  // Kam jdou vaše splátky
  const by = ky + kh + 22;
  text('Kam jdou vaše splátky', M, by, { font: F.head, size: 15 });
  const bw = W - 2 * M, total = d.uver + d.urokyStat, jw = Math.max(bw * (d.uver / total), 150), bh = 26;
  const b1 = by + 30;
  text('Běžný úvěr', M, b1, { size: 9, font: F.semi });
  text(`celkem ${kc(total)} · ${kc(d.splatkaBezna)} měsíčně`, W - M, b1, { size: 8.6, color: MUTE, align: 'right' });
  rr(M, b1 + 15, jw - 2, bh, 6, { fill: INK });
  rr(M + jw, b1 + 15, bw - jw, bh, 6, { fill: CLAY });
  text('jistina ' + kc(d.uver), M + 10, b1 + 23.5, { size: 8.4, color: WHITE, font: F.semi });
  text('úrok ' + kc(d.urokyStat) + ' · platíte vy', M + jw + 10, b1 + 23.5, { size: 8.4, color: WHITE, font: F.semi });
  const b2 = b1 + 54;
  text('Úvěr z Nové zelené úsporám', M, b2, { size: 9, font: F.semi });
  text(`celkem ${kc(d.uver)} · ${kc(d.splatka)} měsíčně`, W - M, b2, { size: 8.6, color: MUTE, align: 'right' });
  rr(M, b2 + 15, jw - 2, bh, 6, { fill: INK });
  rr(M + jw, b2 + 15, bw - jw, bh, 6, { fill: WHITE, stroke: PINE, sw: 1.2, dash: [4, 3] });
  text('jistina ' + kc(d.uver), M + 10, b2 + 23.5, { size: 8.4, color: WHITE, font: F.semi });
  text('úrok platí stát', M + jw + 10, b2 + 23.5, { size: 8.4, color: PINE, font: F.semi });
  text(`Rozdíl ${kc(d.splatkaBezna - d.splatka)} každý měsíc po dobu ${d.doba} let.`, M, b2 + 50, { size: 9, color: MUTE });

  // Z čeho se úvěr skládá
  let my = b2 + 72;
  const pol = (d.polozky || []).filter((p) => p.strop > 0);
  text(pol.length ? 'Z čeho se váš úvěr skládá' : 'Na co jde úvěr použít', M, my, { font: F.head, size: 15 });
  my += 26;
  if (!pol.length) {
    [['Zateplení fasády a střechy', '3 500 Kč za m²'], ['Okna a dveře', '12 000 Kč za m²'], ['Podlaha na terénu', '5 000 Kč za m²'], ['Tepelné čerpadlo', '200 000 až 400 000 Kč'], ['Fotovoltaika s baterií', 'nejvýš 400 000 Kč'], ['Větrání s rekuperací', '200 000 Kč']].forEach((r, i) => {
      const y = my + i * 18.5;
      rr(M, y + 1.5, 8, 8, 2.5, { fill: GOLD });
      text(r[0], M + 15, y, { size: 9.4 });
      text(r[1], W - M, y, { size: 9.4, font: F.semi, align: 'right' });
      page.drawLine({ start: { x: M, y: H - (y + 14) }, end: { x: W - M, y: H - (y + 14) }, thickness: 0.5, color: hex(LINE) });
    });
    my += 6 * 18.5 + 4;
    para('Jednotlivé věci dohromady nejvýš 750 000 Kč, celková renovace domu 2 000 000 Kč. Svůj dům si poskládáte v kalkulačce na marek-marek.cz/nova-zelena-usporam.', M, my, W - 2 * M, { size: 8.6, color: MUTE, lh: 12 });
    my += 30;
  }
  const dva = pol.length > 7, naSloupec = dva ? Math.ceil(pol.length / 2) : pol.length;
  const rowH = dva ? 17 : 18.5, colW = dva ? (W - 2 * M - 22) / 2 : W - 2 * M;
  pol.forEach((p, i) => {
    const c = dva ? Math.floor(i / naSloupec) : 0, x = M + c * (colW + 22), y = my + (i - c * naSloupec) * rowH;
    rr(x, y + 1.5, 8, 8, 2.5, { fill: GOLD });
    text(p.nazev, x + 15, y, { size: dva ? 8.8 : 9.4 });
    if (p.vypocet && !dva) text(p.vypocet, M + 300, y, { size: 8.6, color: MUTE, align: 'right' });
    text(kc(p.strop), x + colW, y, { size: dva ? 8.8 : 9.4, font: F.semi, align: 'right' });
    page.drawLine({ start: { x, y: H - (y + rowH - 4.5) }, end: { x: x + colW, y: H - (y + rowH - 4.5) }, thickness: 0.5, color: hex(LINE) });
  });
  if (pol.length) {
    my += naSloupec * rowH + 4;
    text('Úvěr bez úroku', M, my, { size: 10.5, font: F.semi });
    text(kc(d.uver), W - M, my, { size: 10.5, font: F.semi, align: 'right' });
    my += 17;
  }
  const notes = [];
  if (d.omezenoProgramem) notes.push(`Součet stropů je ${kc(d.stropOpatreni)}, program ale půjčí nejvýš ${kc(d.stropProgramu)}.`);
  if (d.dofinancovani > 0) notes.push(`Rekonstrukce stojí o ${kc(d.dofinancovani)} víc, než pokryje úvěr bez úroku. Běžný úvěr na zbytek by stál asi ${kc(d.splatkaDofin)} měsíčně, dohromady ${kc(d.celkemMesicne)}.`);
  if (pol.length) notes.push('Přesné částky určí odborník podle skutečných rozměrů domu. Úvěr nikdy nepřekročí skutečnou cenu prací.');
  notes.forEach((n) => { my = para(n, M, my, W - 2 * M, { size: 8.2, color: MUTE, lh: 11.6 }) + 1.5; });
  foot(1, my > H - 62);

  /* ───────────── Strana 2 ───────────── */
  page = doc.addPage([W, H]);
  brand(34);
  text('Co teď udělat', M, 78, { font: F.head, size: 30 });
  para('Pět kroků od dnešního výpočtu k opravenému domu. První je zdarma a nic po něm neplatíte, dokud nevíte, že úvěr dostanete.', M, 118, 380, { size: 10.4, color: MUTE, lh: 15 });

  const steps = [
    ['Ověření zdarma', '20 minut po telefonu', 'Projdeme příjmy, splátky a dům. Řeknu vám, jestli úvěr reálně dostanete, kolik a na jak dlouho.', '0 Kč'],
    ['Projekt a žádost', 'partnerská projekční firma', 'Odborník přijede, změří dům, připraví podklady a podá za vás žádost Státnímu fondu životního prostředí.', 'záloha 20 000 Kč až po ověření'],
    ['Rozhodnutí', 'stát', 'Fond žádost zkontroluje a potvrdí nejvyšší částku úvěru bez úroku.', ''],
    ['Úvěr', 'já a stavební spořitelna', 'Vyřídím úvěr a případně i dofinancování zbytku. Na podpis smlouvy je 12 měsíců od rozhodnutí.', '0 Kč, platí mě spořitelna'],
    ['Oprava', 'firmy, které si vyberete', 'Na dokončení a doložení jsou 3 roky. Potom pět let bydlíte, splácíte a dům neprodáváte.', 'z úvěru'],
  ];
  let sy = 160; const sx = M + 34, sW = W - 2 * M - 34;
  steps.forEach((s, i) => {
    const first = i === 0, h = 47;
    if (i < steps.length - 1) page.drawLine({ start: { x: M + 13, y: H - (sy + 26) }, end: { x: M + 13, y: H - (sy + h + 8) }, thickness: 1.2, color: hex(SAND2) });
    dot(M + 13, sy + 13, 13, first ? GOLD : SAND);
    text(String(i + 1), M + 13, sy + 6.5, { font: F.head, size: 13, align: 'center' });
    rr(sx, sy - 6, sW, h, 14, first ? { fill: GOLDSOFT } : { fill: WHITE, stroke: LINE, sw: 1 });
    const tw = text(s[0], sx + 16, sy + 5, { font: F.head, size: 13.5 });
    text('· ' + s[1], sx + 16 + tw + 6, sy + 8.4, { size: 8.6, color: MUTE });
    if (s[3]) text(s[3], sx + sW - 16, sy + 8, { size: 8.6, font: F.semi, align: 'right', color: first ? INK : MUTE });
    para(s[2], sx + 16, sy + 22, sW - 32, { size: 8.8, color: INK, lh: 12 });
    sy += h + 7;
  });

  // Dva sloupce: co si připravit / na co si dát pozor
  const cy = sy + 6, cw = (W - 2 * M - 14) / 2, ch = 160;
  rr(M, cy, cw, ch, 18, { fill: SAND });
  text('Co si připravit na první hovor', M + 18, cy + 18, { font: F.head, size: 13 });
  let yy = cy + 44;
  ['Kolik zhruba čistého měsíčně vyděláváte (vy i partner)', 'Jaké splátky teď platíte', 'Na koho je dům napsaný a kdy byl postavený', 'Vyúčtování energií za poslední rok', 'Nabídky od firem, pokud už nějaké máte'].forEach((t) => {
    rr(M + 18, yy + 0.5, 9.5, 9.5, 3, { fill: WHITE, stroke: INK, sw: 1 });
    yy = para(t, M + 35, yy, cw - 53, { size: 9, lh: 12.4 }) + 6;
  });
  const cx2 = M + cw + 14;
  rr(cx2, cy, cw, ch, 18, { fill: WHITE, stroke: LINE, sw: 1 });
  text('Na co si dát pozor', cx2 + 18, cy + 18, { font: F.head, size: 13 });
  yy = cy + 44;
  [['Spořitelna může říct ne.', 'Stát schválí projekt, úvěr posuzuje spořitelna podle vašich příjmů. Proto začínáme ověřením.'],
    ['Pět let dům neprodáte.', 'Počítá se od dokončení opravy. Musíte v něm mít i trvalý pobyt.'],
    ['Úvěr nepokryje všechno.', 'Koupelnu, elektřinu ani plynový kotel program neuzná. Zbytek jde dofinancovat.']].forEach((t) => {
    text(t[0], cx2 + 18, yy, { size: 9.2, font: F.semi });
    yy = para(t[1], cx2 + 18, yy + 13, cw - 36, { size: 8.6, color: MUTE, lh: 11.8 }) + 7;
  });

  // Výzva
  const vy = cy + ch + 12, vh = 96;
  rr(M, vy, W - 2 * M, vh, 20, { fill: INK });
  text('Zjistěte, jestli vám spořitelna půjčí', M + 24, vy + 22, { font: F.head, size: 18, color: WHITE });
  dot(M + 24 + F.head.widthOfTextAtSize('Zjistěte, jestli vám spořitelna půjčí', 18) + 3.6, vy + 34.6, 2.2, GOLD);
  text('Zabere to 20 minut, je to zdarma a k ničemu vás to nezavazuje.', M + 24, vy + 50, { size: 9.6, color: '#B9BBC2' });
  rr(M + 24, vy + 68, 132, 24, 12, { fill: GOLD });
  text('+420 778 511 166', M + 24 + 66, vy + 75, { size: 10, font: F.semi, align: 'center' });
  text('nebo si vyberte termín: marek-marek.cz/rezervace', M + 168, vy + 75.4, { size: 9.4, color: WHITE });
  text('Program nemá pevné datum konce. Běží, dokud jsou v něm peníze, a žádosti se vyřizují v pořadí, v jakém přišly.', M, vy + vh + 14, { size: 8.8, font: F.semi });

  // Právní část
  let py = vy + vh + 34;
  ['Reprezentativní příklad úvěru najdete na marek-marek.cz/nova-zelena-usporam/#zdroje. Na poskytnutí úvěru není právní nárok, poskytovatel posuzuje úvěruschopnost žadatele. Úrok 0 % platí při splnění podmínek programu a úvěrové smlouvy.',
    'Marek Marek, IČO 05474434, je vázaným zástupcem samostatného zprostředkovatele BEplan finanční plánování s.r.o., IČO 05779944, podle zákona č. 257/2016 Sb., o spotřebitelském úvěru. Tento dokument není oficiálním materiálem programu Nová zelená úsporám.'].forEach((t) => {
    py = para(t, M, py, W - 2 * M, { size: 6.9, color: MUTE, lh: 9.6 }) + 3;
  });
  foot(2);

  return doc.save();
}

module.exports = { nzuPdf };
