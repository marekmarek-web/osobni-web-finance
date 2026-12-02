# 08 · Zadání pro kódování (Opus)

Všechno potřebné je v této složce. Texty ber tak, jak jsou, a měň je jen po dohodě s Markem; kde je `⚠︎OVĚŘIT` nebo `{{…}}`, nech značku viditelnou v kódu jako komentář a v textu použij neutrální znění, dokud to Marek nepotvrdí.

## Co postavit

| # | Výstup | Podle |
|---|---|---|
| 1 | Stránka `/nova-zelena-usporam/index.html` | `04-landing-page.md` |
| 2 | Kalkulačka `assets/js/nzu.js` + styly `assets/nzu.css` | `05-kalkulacka.md` |
| 3 | Stránka `/oprav-dum-po-babicce/index.html` | konec `04-landing-page.md` |
| 4 | JSON-LD, titulky, popisy, sitemap, interní odkazy | `03-seo.md` |
| 5 | Pole poptávky, události GA4, e-mail C1 | `07-rezervace-a-poptavky.md`, `06-emaily.md` |

Mimo tuto fázi: podstránka `/nova-zelena-usporam/podminky/` má zadání v `03-seo.md`, kap. 11. Stavět ji až po Markově rozhodnutí.

## Jak je web postavený (ověřeno v repozitáři)

- Produkční stránky jsou **statické HTML v kořeni** (`/hypotecnikalkulacka/index.html`, `/rezervace/index.html`…), styl `assets/site.css`, skripty `assets/js/*.js`. Hlavička, patička, cookie lišta a dialog `#kontakt-okno` jsou v každé stránce vložené natvrdo: zkopíruj je z `/hypotecnikalkulacka/index.html` a neměň.
- Vzor stránky s kalkulačkou: `/hypotecnikalkulacka/index.html` + `assets/js/bydleni.js` + `assets/bydleni.css`. Drž stejné třídy (`.tile`, `.sec`, `.kicker`, `.pill`, `.btn.p/.g/.line`, `.faq`, `.dsum`, `.proof`, `.fine`).
- Tokeny: `--ink`, `--sand`, `--paper`, `--gold`, `--pine`, `--clay`, písma Bricolage a Inter. Nové barvy nepřidávej.
- Formuláře: `wireForm` a `sendLead` v `assets/js/ui.js`. Stránka nastaví `window.MM_summary = () => '…'`, dialog ho přiloží po zaškrtnutí.
- Referenční sazby: `scripts/rates/rates-snapshot.json`, do HTML je denně zapisuje `scripts/rates/apply-to-html.mjs` jako `data-ref`, `data-ref-uver`. **Rozšiř ten skript, aby zapisoval i do nové stránky**, jinak srovnávací sazba zastará.
- Vedle toho existuje `next-app/` (Next.js) se `scripts/sync-public-assets.mjs` a přepisy v `next-app/next.config.ts`. Než přidáš nové složky, **zjisti, co skutečně běží v produkci** (kořen má `CNAME` i `vercel.json`) a přidej nové cesty tam, kde je to potřeba (`COPY_DIRS`, `rewrites`). Nehádej.
- 3D dům: `assets/js/dum3d.js` + `assets/vendor/three.module.min.js`. Použij ho pro sekci „Na co jde půjčit" jen pokud jdou přidat klikací body bez zásahu do hypoteční stránky. Jinak čárový SVG řez domem. Bez JavaScriptu musí být vidět tabulka stropů.

## Pořadí práce

1. Kalkulačka jako čistá funkce bez DOM (`nzuCalc(input) → output`) + testy na 14 kontrolních případů z `05-kalkulacka.md`, kap. 8. Teprve pak rozhraní.
2. Stránka pilíře se statickým obsahem, který dává smysl i bez JavaScriptu (všechny texty, tabulky a otázky v HTML).
3. Napojení kalkulačky, hero mini výpočet sdílí stav s hlavní kalkulačkou.
4. Infografika „Kam jdou vaše splátky" jako HTML/SVG řízené stejnými čísly.
5. Poptávky, `MM_summary`, skrytá pole, UTM.
6. Stránka o babičce.
7. SEO: JSON-LD, sitemap, odkazy z úvodu, menu, patičky, hypoteční kalkulačky, `/reality/`, `/podnikatele/`.
8. Události GA4 (jen po souhlasu, stejně jako zbytek webu).

## Na čem to nesmí spadnout

- **Čísla.** Stropy, lhůty a podmínky jen z `01-fakta-programu.md`, část A. Konstanty na jednom místě s označením verze pokynů.
- **Žádný slib schválení úvěru**, žádné „dotace" jako označení úvěru, žádná oficiální loga programu, fondu, EU ani bank.
- **Reprezentativní příklad** a věta „není oficiálním webem programu" musí být na stránce vždy (sekce 16).
- **Bez JavaScriptu** je stránka čitelná a má funkční telefon a odkaz na rezervaci.
- **Mobil 360 px**: žádné vodorovné posouvání, tabulky se zalamují nebo posouvají ve vlastním rámu, posuvníky jdou ovládat palcem.
- **Přístupnost**: posuvníky mají popisky a jdou ovládat klávesnicí, grafy mají textovou alternativu, kontrast podle stávajícího webu.
- **Rychlost**: žádné nové knihovny. Three.js načítat až při přiblížení sekce s domem.
- Soukromí: nic se neodesílá, dokud člověk nepošle formulář. Příjem a splátky jen se zaškrtnutím „Přiložit výpočet".

## Kontrola před odevzdáním

- [ ] 14 kontrolních případů kalkulačky prochází
- [ ] Hero ukazuje 5 556 Kč / 498 596 Kč při 1 000 000 Kč, 15 let a referenční sazbě 5,79 %
- [ ] Stránka projde validátorem strukturovaných dat, `FAQPage` odpovídá viditelnému textu
- [ ] `sitemap.xml` obsahuje obě nové adresy
- [ ] Denní skript sazeb zapisuje i do nové stránky
- [ ] Snímky obrazovky 360 px a 1440 px, vypnutý JavaScript
- [ ] Všechna `⚠︎OVĚŘIT` a `{{…}}` vypsaná Markovi jako seznam k potvrzení
- [ ] Složka `docs/nzu/` není dostupná na veřejném webu (obsahuje interní strategii a telefonní skripty; ověř podle toho, jak se web nasazuje)
