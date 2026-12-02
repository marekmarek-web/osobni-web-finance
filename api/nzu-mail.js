/* HTML e-maily ke kampani Nová zelená úsporám.
   Tabulkové rozložení a styly přímo u prvků, aby vypadaly stejně v Gmailu, Seznamu, Apple Mailu i Outlooku.
   Žádné obrázky: grafika je z barevných buněk, takže se zobrazí i tam, kde pošta obrázky blokuje. */
const INK = '#16181D', MUTE = '#5C5E66', LINE = '#E4E0D6', SAND = '#F4F1EA', SAND2 = '#EAE6DB', GOLD = '#F6B91A', SOFT = '#FBE7AE', PINE = '#0B7A5B', CLAY = '#A8482A';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const WEB = 'https://www.marek-marek.cz/nova-zelena-usporam/';
const REZ = 'https://www.marek-marek.cz/rezervace/';
const NB = ' ';
const kc = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'Kč';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const anuita = (P, rocni, let_) => { const m = rocni / 1200, n = let_ * 12; return m === 0 ? P / n : (P * m) / (1 - Math.pow(1 + m, -n)); };
const pct = (s) => String(s).replace('.', ',') + NB + '%';
const utm = (url, c, obsah) => url + (url.indexOf('?') < 0 ? '?' : '&') + 'utm_source=email&utm_medium=email&utm_campaign=' + c + (obsah ? '&utm_content=' + obsah : '');

const tbl = (inner, style) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;${style || ''}">${inner}</table>`;
const gap = (h) => `<tr><td style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</td></tr>`;
const row = (inner, style) => `<tr><td style="${style || ''}">${inner}</td></tr>`;
const kicker = (t, color) => `<div style="font:700 11px/1.3 ${FONT};letter-spacing:1.4px;text-transform:uppercase;color:${color || MUTE}">${esc(t)}</div>`;
const h2 = (t) => `<div style="font:700 21px/1.25 ${FONT};color:${INK};letter-spacing:-.2px">${esc(t)}</div>`;
const p = (t, style) => `<div style="font:400 15px/1.55 ${FONT};color:${INK};${style || ''}">${t}</div>`;
const btn = (label, href, tmave) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td bgcolor="${tmave ? INK : GOLD}" style="border-radius:999px"><a href="${href}" style="display:inline-block;padding:15px 30px;font:700 16px/1 ${FONT};color:${tmave ? '#FFFFFF' : INK};text-decoration:none;border-radius:999px">${esc(label)}</a></td></tr></table>`;
/* Vodorovný pruh: vyplněná část v procentech šířky. */
const bar = (podil, barva, vyska, pozadi) => {
  const w = Math.max(2, Math.min(100, Math.round(podil * 100)));
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td width="${w}%" bgcolor="${barva}" style="height:${vyska}px;line-height:${vyska}px;font-size:0;border-radius:${Math.round(vyska / 2)}px">&nbsp;</td>${w < 100 ? `<td bgcolor="${pozadi || 'transparent'}" style="height:${vyska}px;line-height:${vyska}px;font-size:0">&nbsp;</td>` : ''}</tr></table>`;
};
const kroky = (list) => tbl(list.map((k, i) => `<tr><td width="44" valign="top" style="padding:0 0 16px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="32" height="32" align="center" bgcolor="${i === 0 ? GOLD : SAND}" style="border-radius:16px;font:700 14px/32px ${FONT};color:${INK}">${i + 1}</td></tr></table></td><td valign="top" style="padding:0 0 16px"><div style="font:700 15px/1.4 ${FONT};color:${INK}">${esc(k[0])}</div><div style="font:400 14px/1.5 ${FONT};color:${MUTE}">${esc(k[1])}</div></td></tr>`).join(''));

function obal(obsah, nahled, paticka) {
  return `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>Marek Marek</title></head>
<body style="margin:0;padding:0;background:${SAND};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${SAND}">${esc(nahled)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${SAND}"><tr><td align="center" style="padding:24px 12px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td style="padding:4px 8px 18px"><a href="https://www.marek-marek.cz/" style="text-decoration:none"><span style="font:800 20px/1 ${FONT};color:${INK};letter-spacing:-.3px">Marek Marek<span style="color:${GOLD}">.</span></span><br><span style="font:400 12px/1.6 ${FONT};color:${MUTE}">Finanční partner</span></a></td></tr>
${obsah}
<tr><td style="padding:22px 8px 0;font:400 12px/1.55 ${FONT};color:${MUTE}">${paticka.join('<br><br>')}</td></tr>
</table></td></tr></table></body></html>`;
}
const karta = (inner, bg, pad) => `<tr><td bgcolor="${bg || '#FFFFFF'}" style="border-radius:22px;padding:${pad || '26px 24px'}">${inner}</td></tr>`;
const PRAVNI = `Marek Marek, IČO 05474434, je vázaným zástupcem samostatného zprostředkovatele BEplan finanční plánování s.r.o., IČO 05779944, podle zákona č. 257/2016 Sb., o spotřebitelském úvěru. Úvěr poskytuje stavební spořitelna, na jeho poskytnutí není právní nárok. Úrok 0 % platí při splnění podmínek programu a úvěrové smlouvy. <a href="${WEB}#zdroje" style="color:${MUTE}">Reprezentativní příklad</a>. Tento e-mail není oficiálním sdělením programu Nová zelená úsporám.`;
const PODPIS = `<div style="font:700 15px/1.4 ${FONT};color:${INK}">Marek Marek</div><div style="font:400 14px/1.6 ${FONT};color:${MUTE}"><a href="tel:+420778511166" style="color:${INK};text-decoration:none;font-weight:600">+420 778 511 166</a> · <a href="mailto:kontakt@marek-marek.cz" style="color:${MUTE}">kontakt@marek-marek.cz</a></div>`;

/* Srovnání dvou úvěrů jako dva pruhy. */
function srovnani(uver, doba, sazba) {
  const bezna = anuita(uver, sazba, doba), uroky = bezna * doba * 12 - uver, celkem = uver + uroky, splatka = uver / (doba * 12);
  const podil = uver / celkem, j = Math.round(podil * 100);
  const pruh1 = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td width="${j}%" bgcolor="${INK}" style="height:34px;border-radius:10px 0 0 10px;padding:0 0 0 12px;font:600 12px/34px ${FONT};color:#FFFFFF;white-space:nowrap">jistina</td><td bgcolor="${CLAY}" style="height:34px;border-radius:0 10px 10px 0;padding:0 0 0 10px;font:600 12px/34px ${FONT};color:#FFFFFF;white-space:nowrap">úrok ${kc(uroky)}</td></tr></table>`;
  const pruh2 = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td width="${j}%" bgcolor="${GOLD}" style="height:34px;border-radius:10px;padding:0 0 0 12px;font:600 12px/34px ${FONT};color:${INK};white-space:nowrap">jistina</td><td style="height:34px;padding:0 0 0 10px;font:600 12px/34px ${FONT};color:${PINE};white-space:nowrap">úrok platí stát</td></tr></table>`;
  const popis = (l, r) => tbl(`<tr><td style="font:600 14px/1.4 ${FONT};color:${INK};padding:0 0 6px">${l}</td><td align="right" style="font:400 13px/1.4 ${FONT};color:${MUTE};padding:0 0 6px;white-space:nowrap">${r}</td></tr>`);
  return popis(`Běžný úvěr za ${pct(sazba)}`, `${kc(bezna)} měsíčně`) + pruh1 + `<div style="height:16px;line-height:16px;font-size:0">&nbsp;</div>` + popis('Úvěr bez úroku', `${kc(splatka)} měsíčně`) + pruh2
    + `<div style="margin-top:14px;font:400 14px/1.5 ${FONT};color:${MUTE}">Rozdíl <b style="color:${INK}">${kc(bezna - splatka)} každý měsíc</b> po dobu ${doba} let.</div>`;
}

/* 1) Automatický e-mail s výpočtem z kalkulačky. d: { uver, doba, sazba, dofin, out, dum } */
function mailVypocet(d) {
  const C = 'nzu-vypocet';
  const splatka = d.uver / (d.doba * 12), bezna = anuita(d.uver, d.sazba, d.doba), uroky = bezna * d.doba * 12 - d.uver;
  const pol = ((d.out && d.out.polozky) || []).filter((x) => x.strop > 0);
  const max = pol.reduce((m, x) => Math.max(m, x.strop), 1);
  const BARVY = [GOLD, INK, '#C9920A', '#8A8C94', PINE, CLAY];
  const slozeni = pol.length ? karta(
    kicker('Z čeho se váš úvěr skládá') + `<div style="height:14px;font-size:0">&nbsp;</div>` +
    tbl(pol.map((x, i) => `<tr><td style="padding:0 0 4px;font:600 14px/1.4 ${FONT};color:${INK}">${esc(x.kratce || x.nazev)}</td><td align="right" style="padding:0 0 4px;font:700 14px/1.4 ${FONT};color:${INK};white-space:nowrap">${kc(x.strop)}</td></tr><tr><td colspan="2" style="padding:0 0 12px">${bar(x.strop / max, BARVY[i % BARVY.length], 8, SAND)}</td></tr>`).join('')) +
    (d.out.omezenoProgramem ? p(`Součet je ${kc(d.out.stropOpatreni)}. Program u ${d.out.komplexni ? 'celkové renovace' : 'opravy části domu'} půjčí nejvýš ${kc(d.out.stropProgramu)}.`, `font-size:13px;color:${MUTE}`) : '')
  ) + gap(12) : '';
  const dofin = d.dofin > 0 ? karta(kicker('Zbytek ceny', CLAY) + `<div style="height:8px;font-size:0">&nbsp;</div>` + p(`Rekonstrukce stojí o <b>${kc(d.dofin)}</b> víc, než pokryje úvěr bez úroku. I na ten zbytek umím najít úvěr a spočítám vám obě splátky dohromady.`), '#FFFFFF') + gap(12) : '';
  const obsah = [
    karta(
      kicker('Váš výpočet', GOLD) +
      `<div style="font:800 44px/1.1 ${FONT};color:#FFFFFF;letter-spacing:-1px;padding:10px 0 2px">${kc(splatka)}</div>` +
      `<div style="font:400 16px/1.4 ${FONT};color:#C9CAD0">měsíčně, úrok 0 %</div>` +
      `<div style="height:18px;font-size:0">&nbsp;</div>` +
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#2A2D35" style="border-radius:999px;padding:8px 14px;font:600 13px/1 ${FONT};color:${GOLD}">to je ${kc(splatka * 12 / 365)} denně</td></tr></table>` +
      `<div style="height:14px;font-size:0">&nbsp;</div>` +
      `<div style="font:400 14px/1.5 ${FONT};color:#C9CAD0">Půjčíte si ${kc(d.uver)} na ${d.doba} let. Vrátíte ${kc(d.uver)}. Ani korunu navíc.</div>`,
      INK, '30px 26px'),
    gap(12),
    `<tr><td>${tbl(`<tr><td width="50%" valign="top" bgcolor="${GOLD}" style="border-radius:22px;padding:20px 18px"><div style="font:600 13px/1.4 ${FONT};color:${INK}">Půjčíte si bez úroku</div><div style="font:800 23px/1.25 ${FONT};color:${INK};padding-top:4px">${kc(d.uver)}</div></td><td width="12" style="font-size:0">&nbsp;</td><td width="50%" valign="top" bgcolor="#FFFFFF" style="border-radius:22px;padding:20px 18px"><div style="font:600 13px/1.4 ${FONT};color:${MUTE}">Úroky za vás zaplatí stát</div><div style="font:800 23px/1.25 ${FONT};color:${PINE};padding-top:4px">${kc(uroky)}</div></td></tr>`)}</td></tr>`,
    gap(12),
    karta(kicker('Kam jdou vaše splátky') + `<div style="height:14px;font-size:0">&nbsp;</div>` + srovnani(d.uver, d.doba, d.sazba)),
    gap(12),
    slozeni,
    dofin,
    karta(
      h2('Co teď udělat') + `<div style="height:16px;font-size:0">&nbsp;</div>` +
      kroky([
        ['Zdarma si ověřte, jestli vám úvěr dají', '20 minut po telefonu nebo online. Spočítám, kolik vám spořitelna půjčí.'],
        ['Projekt a žádost připraví projekční firma', 'Zálohu 20 000 Kč platíte až potom, co projdete mým ověřením.'],
        ['Stát žádost schválí, já vyřídím úvěr', 'Pak opravujete. Na dokončení máte 3 roky.'],
      ]) +
      `<div style="height:6px;font-size:0">&nbsp;</div>` + btn('Vybrat 20 minut zdarma', utm(REZ, C, 'cta')) +
      `<div style="padding-top:12px;text-align:center;font:400 14px/1.5 ${FONT};color:${MUTE}">nebo zavolejte <a href="tel:+420778511166" style="color:${INK};font-weight:700;text-decoration:none">+420 778 511 166</a>, případně jen odpovězte na tento e-mail</div>`),
    gap(12),
    karta(tbl(`<tr><td width="6" bgcolor="${GOLD}" style="border-radius:3px;font-size:0">&nbsp;</td><td style="padding-left:14px"><div style="font:700 15px/1.4 ${FONT};color:${INK}">Program nemá pevné datum konce</div><div style="font:400 14px/1.5 ${FONT};color:${MUTE}">Běží, dokud jsou v něm peníze. Žádosti se vyřizují v pořadí, v jakém přišly, takže se vyplatí neodkládat.</div></td></tr>`), SOFT, '18px 20px'),
    gap(12),
    karta(p('<b>V příloze</b> máte plán opravy domu na dvě strany: výpočet, pět kroků a seznam podkladů, které si připravit.', 'font-size:14px') +
      `<div style="height:14px;font-size:0">&nbsp;</div>` + p(`Chcete zkusit jinou variantu? <a href="${utm(WEB, C, 'kalkulacka')}#kalkulacka" style="color:${INK};font-weight:700">Poskládejte si dům znovu</a>.`, 'font-size:14px') +
      `<div style="height:18px;font-size:0">&nbsp;</div>` + PODPIS),
  ].join('\n');
  return obal(obsah, `Úvěr ${kc(d.uver)} na ${d.doba} let, úroky ${kc(uroky)} zaplatí stát.`, [
    `Srovnání počítá s běžným úvěrem za ${pct(d.sazba)} ročně. Je to orientační výpočet: přesný strop určí odborník podle skutečných rozměrů domu a úvěr schvaluje stavební spořitelna podle vašich příjmů.`,
    PRAVNI,
    'Tento e-mail jste si vyžádali v kalkulačce na webu marek-marek.cz. Další zprávy vám bez vašeho souhlasu posílat nebudu.',
  ]);
}

/* 2) Informační e-mail pro lidi, kteří řeknou „pošlete mi to do e-mailu“. Posílá se ručně, [hranaté závorky] se doplní. */
function mailInfo(opts) {
  const o = opts || {}, sazba = o.sazba || 5.79, C = o.kampan || 'nzu-b1';
  const PRIKLADY = [[300000, 10], [750000, 15], [1000000, 15], [2000000, 15]];
  const maxS = 2000000 / 180;
  const radky = PRIKLADY.map(([u, l]) => {
    const s = u / (l * 12), b = anuita(u, sazba, l), ur = b * l * 12 - u;
    return `<tr><td style="padding:12px 0 4px;font:700 15px/1.3 ${FONT};color:${INK}">${kc(u)} <span style="font-weight:400;color:${MUTE};font-size:13px">na ${l} let</span></td><td align="right" style="padding:12px 0 4px;font:800 17px/1.3 ${FONT};color:${INK};white-space:nowrap">${kc(s)}<span style="font:400 12px ${FONT};color:${MUTE}"> /měs.</span></td></tr>`
      + `<tr><td colspan="2">${bar(s / maxS, GOLD, 10, SAND)}</td></tr>`
      + `<tr><td colspan="2" style="padding:5px 0 10px;border-bottom:1px solid ${LINE};font:400 13px/1.4 ${FONT};color:${MUTE}">běžný úvěr: ${kc(b)} měsíčně · na úrocích ušetříte <b style="color:${PINE}">${kc(ur)}</b></td></tr>`;
  }).join('');
  const NACO = [['Zateplení fasády a střechy', '3 500 Kč za m²'], ['Okna a dveře', '12 000 Kč za m²'], ['Tepelné čerpadlo', '200 až 400 tisíc Kč'], ['Fotovoltaika s baterií', 'až 400 tisíc Kč'], ['Větrání s rekuperací', '200 tisíc Kč'], ['Ohřev vody', '100 tisíc Kč']];
  const dlazdice = [];
  for (let i = 0; i < NACO.length; i += 2) {
    const b = (x) => `<td width="50%" valign="top" bgcolor="${SAND}" style="border-radius:14px;padding:14px"><div style="font:700 14px/1.35 ${FONT};color:${INK}">${x[0]}</div><div style="font:400 13px/1.4 ${FONT};color:${MUTE}">${x[1]}</div></td>`;
    dlazdice.push(`<tr>${b(NACO[i])}<td width="10" style="font-size:0">&nbsp;</td>${b(NACO[i + 1])}</tr><tr><td colspan="3" style="height:10px;font-size:0">&nbsp;</td></tr>`);
  }
  const odr = (list, barva, znak) => tbl(list.map((t) => `<tr><td width="26" valign="top" style="padding:0 0 9px;font:700 15px/1.5 ${FONT};color:${barva}">${znak}</td><td valign="top" style="padding:0 0 9px;font:400 15px/1.5 ${FONT};color:${INK}">${t}</td></tr>`).join(''));
  const m1 = anuita(1000000, sazba, 15), u1 = m1 * 180 - 1000000;
  const obsah = [
    karta(p(`Dobrý den, ${esc(o.osloveni || '[oslovení]')},`, 'padding-bottom:10px') + p('jak jsme se domluvili, posílám shrnutí. Je to na dvě minuty čtení.')),
    gap(12),
    karta(
      kicker('Oprava rodinného domu', GOLD) +
      `<div style="font:800 34px/1.15 ${FONT};color:#FFFFFF;letter-spacing:-.6px;padding:10px 0 10px">Půjčíte si milion.<br>Vrátíte milion.</div>` +
      `<div style="font:400 16px/1.5 ${FONT};color:#C9CAD0">Úvěr od stavební spořitelny, u kterého úroky za vás platí stát. Vy vracíte jen to, co jste si půjčili. Není to dotace, peníze se vracejí.</div>` +
      `<div style="height:20px;font-size:0">&nbsp;</div>` +
      tbl(`<tr><td width="50%" valign="top"><div style="font:800 22px/1.2 ${FONT};color:${GOLD}">0 %</div><div style="font:400 13px/1.4 ${FONT};color:#C9CAD0">úrok pro vás</div></td><td width="50%" valign="top"><div style="font:800 22px/1.2 ${FONT};color:${GOLD}">až 2 000 000 Kč</div><div style="font:400 13px/1.4 ${FONT};color:#C9CAD0">na jeden dům, až na 15 let</div></td></tr>`),
      INK, '30px 26px'),
    gap(12),
    karta(kicker('Rychlá kalkulace') + `<div style="height:6px;font-size:0">&nbsp;</div>` + h2('Kolik budete platit') + tbl(radky) +
      `<div style="height:18px;font-size:0">&nbsp;</div>` + btn('Spočítat můj dům', utm(WEB, C, 'kalkulace') + '#kalkulacka') +
      `<div style="padding-top:10px;text-align:center;font:400 13px/1.5 ${FONT};color:${MUTE}">Naklikáte si dům a hned vidíte svou splátku.</div>`),
    gap(12),
    karta(kicker('Milion na 15 let') + `<div style="height:14px;font-size:0">&nbsp;</div>` + srovnani(1000000, 15, sazba)),
    gap(12),
    karta(h2('Na co se dá půjčit') + `<div style="height:14px;font-size:0">&nbsp;</div>` + tbl(dlazdice.join('')) +
      p(`Na jednotlivé věci nejvýš 750 000 Kč, na celkovou renovaci až 2 000 000 Kč. Nejméně 100 000 Kč.`, `font-size:13px;color:${MUTE}`)),
    gap(12),
    karta(h2('Pro koho to je') + `<div style="height:12px;font-size:0">&nbsp;</div>` +
      odr(['Dům je napsaný na vás nebo na rodinu, ne na firmu.', 'Byl postavený před rokem 2013.', 'Bydlíte v něm vy, vaši rodiče nebo děti.'], PINE, '✓') +
      `<div style="height:10px;font-size:0">&nbsp;</div>` + h2('Na co si dát pozor') + `<div style="height:12px;font-size:0">&nbsp;</div>` +
      odr(['Spořitelna si vás prověří jako u každého úvěru.', 'Pět let po dokončení nesmíte dům prodat.', 'Úvěr kryje jen to, co je na faktuře.'], CLAY, '!')),
    gap(12),
    karta(h2('Jak to probíhá') + `<div style="height:16px;font-size:0">&nbsp;</div>` +
      kroky([
        ['Zdarma ověřím, jestli vám úvěr dají a kolik', 'Stačí 20 minut po telefonu.'],
        ['Projekční firma připraví projekt a podá žádost', 'Zálohu 20 000 Kč platíte až potom, co projdete mým ověřením.'],
        ['Stát žádost schválí, já vyřídím úvěr', 'O papíry se starat nemusíte.'],
        ['Opravujete', 'Na dokončení jsou 3 roky.'],
      ]) + btn('Vybrat 20 minut zdarma', utm(REZ, C, 'cta'), true)),
    gap(12),
    karta(tbl(`<tr><td width="6" bgcolor="${GOLD}" style="border-radius:3px;font-size:0">&nbsp;</td><td style="padding-left:14px"><div style="font:700 15px/1.4 ${FONT};color:${INK}">Proč neodkládat</div><div style="font:400 14px/1.5 ${FONT};color:${MUTE}">Program nemá pevné datum konce. Běží, dokud jsou v něm peníze, a žádosti se vyřizují v pořadí, v jakém přišly.</div></td></tr>`), SOFT, '18px 20px'),
    gap(12),
    karta(p(`Ozvu se vám ${esc(o.den || '[den]')}, jestli vám to dává smysl. Kdybyste chtěli dřív, zavolejte nebo odpovězte na tento e-mail.`) + `<div style="height:16px;font-size:0">&nbsp;</div>` + PODPIS +
      `<div style="font:400 13px/1.6 ${FONT};color:${MUTE}">Kancelář: Jana z Dražic 99, Roudnice nad Labem</div>`),
  ].join('\n');
  return obal(obsah, `Milion na 15 let: ${kc(1000000 / 180)} měsíčně místo ${kc(m1)}. Na úrocích ušetříte ${kc(u1)}.`, [
    `Srovnání počítá s běžným úvěrem za ${pct(sazba)} ročně a je orientační.`,
    PRAVNI,
    'Píšu vám, protože jsme spolu mluvili po telefonu. Nechcete další zprávy? Odpovězte „nepsat“.',
  ]);
}

module.exports = { mailVypocet, mailInfo };
