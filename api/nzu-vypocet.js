/**
 * POST /api/nzu-vypocet – pošle návštěvníkovi e-mail s výpočtem z kalkulačky Nová zelená úsporám.
 * Bez npm balíčků. ENV: RESEND_API_KEY, MAIL_FROM, MAIL_TO_MAREK.
 * E-mail se skládá jen z čísel přepočítaných tady na serveru a z pevného textu,
 * aby koncový bod nešel zneužít k rozesílání cizího obsahu.
 */
const ALLOWED = /^https:\/\/(www\.)?marek-marek\.cz$/;
const kc = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč';
const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
const anuita = (P, rocni, let_) => { const m = rocni / 1200, n = let_ * 12; return m === 0 ? P / n : (P * m) / (1 - Math.pow(1 + m, -n)); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function sestav(d) {
  const splatka = d.uver / (d.doba * 12);
  const bezna = anuita(d.uver, d.sazba, d.doba);
  const uroky = bezna * d.doba * 12 - d.uver;
  const sazba = String(d.sazba).replace('.', ',');
  const radky = [
    d.opatreni ? ['Co chcete udělat', d.opatreni] : null,
    ['Úvěr bez úroku', kc(d.uver)],
    ['Doba', d.doba + ' let'],
    ['Splátka', kc(splatka) + ' měsíčně'],
    ['Vrátíte', kc(d.uver)],
    ['Úroky zaplatí stát', kc(uroky)],
  ].filter(Boolean);
  const dofin = d.dofin > 0
    ? `Rekonstrukce stojí o ${kc(d.dofin)} víc, než pokryje úvěr bez úroku. I na ten zbytek umím najít úvěr.`
    : '';
  const odstavce = [
    'Dobrý den,',
    'tady je váš výpočet z kalkulačky. V příloze najdete totéž jako přehled na dvě strany i s tím, co udělat dál:',
    null,
    dofin,
    `Srovnání počítá s běžným úvěrem za ${sazba} % ročně. Je to orientační výpočet: přesný strop určí odborník podle skutečných rozměrů domu a úvěr schvaluje stavební spořitelna podle vašich příjmů.`,
    'Chcete vědět, jestli vám úvěr dají? Odpovězte na tento e-mail, nebo si vyberte 20 minut v kalendáři:\nhttps://www.marek-marek.cz/rezervace/',
    'Program nemá pevné datum konce. Běží, dokud jsou v něm peníze, takže se vyplatí neodkládat.',
    'Marek Marek\n+420 778 511 166 · kontakt@marek-marek.cz\nhttps://www.marek-marek.cz/nova-zelena-usporam/',
  ];
  const paticka = [
    'Marek Marek, IČO 05474434, je vázaným zástupcem samostatného zprostředkovatele BEplan finanční plánování s.r.o., IČO 05779944, podle zákona č. 257/2016 Sb., o spotřebitelském úvěru. Úvěr poskytuje stavební spořitelna, na jeho poskytnutí není právní nárok.',
    'Reprezentativní příklad: https://www.marek-marek.cz/nova-zelena-usporam/#zdroje',
    'Tento e-mail jste si vyžádali v kalkulačce na webu marek-marek.cz. Další zprávy vám bez vašeho souhlasu posílat nebudu.',
  ];
  const sirka = Math.max(...radky.map((r) => r[0].length)) + 2;
  const tabText = radky.map((r) => (r[0] + ':').padEnd(sirka + 1) + r[1]).join('\n');
  const text = odstavce.map((o) => (o === null ? tabText : o)).filter(Boolean).join('\n\n') + '\n\n--\n' + paticka.join('\n');
  const tabHtml = '<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 16px">' + radky.map((r) =>
    `<tr><td style="padding:6px 18px 6px 0;color:#5C5E66">${esc(r[0])}</td><td style="padding:6px 0;font-weight:600">${esc(r[1])}</td></tr>`).join('') + '</table>';
  const html = '<div style="font:16px/1.55 -apple-system,Segoe UI,Arial,sans-serif;color:#16181D;max-width:560px">' +
    odstavce.map((o) => (o === null ? tabHtml : o ? `<p style="margin:0 0 14px">${esc(o).replace(/\n/g, '<br>').replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#16181D">$1</a>')}</p>` : '')).join('') +
    `<p style="margin:22px 0 0;padding-top:14px;border-top:1px solid #E4E0D6;font-size:12.5px;line-height:1.5;color:#5C5E66">${paticka.map(esc).join('<br>').replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#5C5E66">$1</a>')}</p></div>`;
  return { subject: `Váš výpočet: ${kc(splatka)} měsíčně`, text, html };
}

let CALC = null;
function calc() {
  if (CALC) return CALC;
  CALC = require('./nzu-calc.js'); // při sestavení ho sem kopíruje scripts/sync-public-assets.mjs z assets/js/
  return CALC;
}
const ROKY = ['do1945', '1946-1979', '1980-2012', '2013-2022'];
const TOPENI = ['uhli', 'plyn', 'elektrina', 'drevo', 'tc'];
const HOTOVO = ['okna', 'stena', 'strecha', 'strop', 'zemina', 'fve', 'zdroj', 'vzt'];

/* Z požadavku se berou jen čísla a hodnoty z pevných výčtů; všechno ostatní se zahodí. */
function over(body) {
  const email = String(body.email || '').trim();
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email) || email.length > 120) return null;
  if (body.web) return null; // past na roboty
  const C = calc();
  const v = body.vstup && typeof body.vstup === 'object' ? body.vstup : null;
  const sazba = num(v ? v.sazbaRef : body.sazba, 1, 15);
  if (sazba === null) return null;
  let vstup;
  if (v && v.opatreni && typeof v.opatreni === 'object') {
    const o = v.opatreni, op = {};
    ['stena', 'strecha', 'strop', 'okna', 'zemina', 'stineni', 'zelenaStrecha'].forEach((k) => { const n = num(o[k], 0, 3000); if (n) op[k] = n; });
    ['voda', 'vzt', 'odpadniVoda', 'destovka', 'sedaVoda'].forEach((k) => { if (o[k] === true) op[k] = true; });
    if (typeof o.zdroj === 'string' && (o.zdroj === 'plyn' || C.NZU.zdroj[o.zdroj] != null)) op.zdroj = o.zdroj;
    if (o.fve && typeof o.fve === 'object') { const kwp = num(o.fve.kwp, 0, 50), kwh = num(o.fve.kwh, 0, 100); if (kwp) op.fve = { kwp, kwh: kwh || 0 }; }
    vstup = { rezim: 'dum', komplexni: v.komplexni === true, opatreni: op, sazbaRef: sazba };
    const cena = num(v.cenaRealizace, 1, 50000000); if (cena) vstup.cenaRealizace = cena;
  } else {
    const castka = num(v ? v.castka : body.uver, 100000, 2000000);
    if (castka === null) return null;
    vstup = { rezim: 'rychle', castka, sazbaRef: sazba };
  }
  const doba = num(v ? v.doba : body.doba, 3, 15); if (doba) vstup.doba = Math.round(doba);
  const out = C.nzuCalc(vstup);
  if (!out || !(out.uver >= 100000) || out.podMinimem) return null;
  const dm = body.dum && typeof body.dum === 'object' ? body.dum : null;
  let dum = null;
  if (dm) {
    const plocha = num(dm.plocha, 30, 600);
    dum = {
      plocha: plocha ? Math.round(plocha) : null, podlazi: Number(dm.podlazi) === 1 ? 1 : 2,
      rok: ROKY.indexOf(dm.rok) >= 0 ? dm.rok : null, topeni: TOPENI.indexOf(dm.topeni) >= 0 ? dm.topeni : null,
      hotovo: Array.isArray(dm.hotovo) ? dm.hotovo.filter((x) => HOTOVO.indexOf(x) >= 0).slice(0, 8) : [],
    };
  }
  const opatreni = (out.polozky || []).filter((p) => p.strop > 0).map((p) => p.kratce || p.nazev).join(', ').replace(/ /g, ' ');
  return { email, uver: out.uver, doba: out.doba, sazba, dofin: out.dofinancovani || 0, opatreni, out, dum };
}

async function pdf(d) {
  const { PDFDocument, rgb } = require('pdf-lib');
  const fontkit = require('@pdf-lib/fontkit');
  const { nzuPdf } = require('./nzu-pdf.js');
  const fonts = require('./nzu-fonts.js');
  const dnes = new Date();
  const datum = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', day: 'numeric', month: 'numeric', year: 'numeric' }).format(dnes);
  const bytes = await nzuPdf({ PDFDocument, rgb, fontkit, fonts, data: Object.assign({}, d.out, { datum, dum: d.dum }) });
  return Buffer.from(bytes).toString('base64');
}

async function handler(req, res) {
  const origin = req.headers.origin || '';
  const ok = ALLOWED.test(origin);
  if (ok) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!ok) return res.status(403).json({ error: 'Forbidden' });
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM, reply = process.env.MAIL_TO_MAREK;
  if (!key || !from) return res.status(500).json({ error: 'Chybí RESEND_API_KEY nebo MAIL_FROM.' });
  let body = req.body;
  try { if (typeof body === 'string') body = body ? JSON.parse(body) : {}; } catch (e) { body = {}; }
  const d = over(body || {});
  if (!d) return res.status(400).json({ error: 'Neplatná data.' });
  const m = sestav(d);
  let prilohy;
  try { prilohy = [{ filename: 'plan-opravy-domu.pdf', content: await pdf(d) }]; } catch (e) { console.error('PDF', e); }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ from: `Marek Marek <${from.replace(/^.*<|>.*$/g, '')}>`, to: [d.email], reply_to: reply || undefined, subject: m.subject, text: m.text, html: m.html, attachments: prilohy }),
    });
    if (!r.ok) { console.error('Resend', r.status, await r.text()); return res.status(502).json({ error: 'E-mail se nepodařilo odeslat.' }); }
    return res.status(200).json({ ok: true });
  } catch (e) { console.error(e); return res.status(502).json({ error: 'E-mail se nepodařilo odeslat.' }); }
}
module.exports = handler;
module.exports.sestav = sestav;
module.exports.over = over;
module.exports.pdf = pdf;
