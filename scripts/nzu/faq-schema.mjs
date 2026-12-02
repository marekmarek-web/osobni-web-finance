#!/usr/bin/env node
/**
 * Udržuje schéma FAQPage v JSON-LD shodné s viditelnými otázkami na stránce (03-seo, kap. 6:
 * „text ve schématu musí odpovídat viditelnému textu slovo od slova“).
 *
 * Čte otázky z <div class="tile faq" data-faq> (<details><summary>Otázka<i></i></summary><p>Odpověď</p></details>)
 * a přepíše uzel "@type": "FAQPage" v <script type="application/ld+json">.
 *
 * Použití:  node scripts/nzu/faq-schema.mjs           (zapíše)
 *           node scripts/nzu/faq-schema.mjs --check   (jen ověří, při rozdílu skončí kódem 1)
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const PAGES = ['nova-zelena-usporam/index.html', 'oprav-dum-po-babicce/index.html'];

const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export const plain = (h) => h
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<[^>]+>/g, '')
  .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m))
  .replace(/\s+/g, ' ')
  .trim();

export function visibleFaq(html) {
  const box = /<div class="tile faq" data-faq>([\s\S]*?)<\/div>/.exec(html);
  if (!box) throw new Error('Na stránce chybí <div class="tile faq" data-faq>.');
  return [...box[1].matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<i><\/i><\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
    .map((m) => ({ q: plain(m[1]), a: plain(m[2]) }));
}

const LD_RE = /(<script type="application\/ld\+json">\n?)([\s\S]*?)(\n?<\/script>)/;

export function schemaFaq(html) {
  const ld = JSON.parse(LD_RE.exec(html)[2]);
  const node = (ld['@graph'] || [ld]).find((n) => n['@type'] === 'FAQPage');
  return node ? node.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer.text })) : [];
}

export function applyFaq(html) {
  const m = LD_RE.exec(html);
  const ld = JSON.parse(m[2]);
  const node = (ld['@graph'] || [ld]).find((n) => n['@type'] === 'FAQPage');
  if (!node) throw new Error('V JSON-LD chybí uzel FAQPage.');
  node.mainEntity = visibleFaq(html).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));
  return html.replace(LD_RE, (_a, o, _b, c) => o + JSON.stringify(ld, null, 2) + c);
}

async function main() {
  const check = process.argv.includes('--check');
  let bad = 0;
  for (const p of PAGES) {
    const file = resolve(ROOT, p);
    const html = await readFile(file, 'utf8');
    const next = applyFaq(html);
    const n = visibleFaq(html).length;
    if (next === html) console.log(`ok       ${p} (${n} otázek)`);
    else if (check) { bad++; console.log(`ROZDÍL   ${p}: FAQPage neodpovídá viditelným otázkám`); }
    else { await writeFile(file, next); console.log(`zapsáno  ${p} (${n} otázek)`); }
  }
  process.exit(bad ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
