#!/usr/bin/env node
/* Kontrola sestaveného veřejného webu (výstup Jekyllu / GitHub Pages, složka _site).
   Ověří, že pracovní soubory nejsou publikované a že potřebné stránky a soubory ano.
   Spuštění: node scripts/check-public-site.mjs _site */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const site = process.argv[2] || '_site';
if (!existsSync(site)) {
  console.error(`Složka ${site} neexistuje. Nejdřív sestavte web.`);
  process.exit(2);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(relative(site, full).split(sep).join('/'));
  }
  return out;
}

const files = walk(site);

/* Co nesmí být veřejně: pracovní složky, databázové skripty, návody, staré verze. */
const FORBIDDEN = [
  [/^archiv\//, 'stará verze webu'],
  [/^pracovni-materialy\//, 'pracovní materiály'],
  [/^docs\//, 'interní dokumentace'],
  [/^next-app\//, 'zdrojové kódy Next aplikace'],
  [/^scripts\//, 'skripty'],
  [/^calculations\//, 'staré výpočty diagnostiky'],
  [/^partials\//, 'staré šablony'],
  [/^js\//, 'nepoužívané skripty'],
  [/^images\//, 'nepoužívané obrázky'],
  [/^_/, 'záložní složky'],
  [/\.sql$/i, 'databázový skript'],
  [/\.md$/i, 'pracovní poznámky'],
  [/(^|\/)(README|NAVOD|OPRAVA|CHECKLIST|SECURITY|VERCEL)[^/]*\.html$/i, 'návod převedený na stránku'],
  [/^index\.html\.html$/, 'zbloudilá kopie úvodní stránky'],
  [/^config\.js$/, 'konfigurace diagnostiky'],
  [/^\.env/, 'konfigurace prostředí'],
  [/(^|\/)package(-lock)?\.json$/, 'balíčky'],
  [/^vercel\.json$/, 'nastavení Vercelu'],
  [/\.DS_Store$/, 'systémový soubor'],
  [/^(DSC07148\.jpg|EFPA_logo_paticka\.png|Penta\.png|algoimperial\.png|eucs\.webp|fidelity\.png|ishares\.png|marekuvodni\.png\.png)$/, 'nepoužívaný obrázek'],
];

/* Co na webu být musí. */
const REQUIRED = [
  'index.html', '404.html', 'CNAME', 'robots.txt', 'sitemap.xml',
  'assets/site.css', 'assets/js/ui.js', 'assets/js/calc.js', 'assets/js/fin-core.js', 'assets/js/fa.js',
  'fa/index.html', 'financni-analyza/index.html', 'pruvodce/index.html', 'rezervace/index.html',
  'financni-plan/index.html', 'podnikatele/index.html', 'podnikatelelp/index.html',
  'hypotecnikalkulacka/index.html', 'nova-zelena-usporam/index.html',
  'atris.png', 'conseq.png', 'logo_M_white.png',
];

const problems = [];
for (const f of files) {
  for (const [re, why] of FORBIDDEN) {
    if (re.test(f)) { problems.push(`veřejně dostupné (${why}): /${f}`); break; }
  }
}
for (const f of REQUIRED) {
  if (!files.includes(f)) problems.push(`chybí na webu: /${f}`);
}

if (problems.length) {
  console.error(`Kontrola veřejného webu selhala (${problems.length}):`);
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log(`Kontrola veřejného webu: v pořádku (${files.length} souborů, nic pracovního).`);
