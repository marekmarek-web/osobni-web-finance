# 05 · Kalkulačka „Kolik si můžu půjčit a kolik budu splácet"

Cíl: aby člověk, který nikdy nepočítal úrok, do minuty viděl tři čísla: **kolik si může půjčit, kolik bude měsíčně platit a kolik za něj zaplatí stát.** A aby z toho vznikla poptávka s výpočtem v příloze.

Všechny konstanty jsou ze závazných pokynů NZÚ RD verze 1.1 (články v `01-fakta-programu.md`). Počítá se v prohlížeči, nic se neodesílá, dokud člověk nepošle formulář.

## 1. Dva režimy

Přepínač nahoře: **Rychle** (výchozí) / **Podle mého domu**.

### Rychle (dva posuvníky)

- **Kolik si chcete půjčit:** 100 000 až 2 000 000 Kč, krok 10 000, výchozí 1 000 000.
- **Na jak dlouho:** v letech, rozsah podle pravidel níže, výchozí nejdelší povolená doba bez zástavy.

Je to stejný výpočet jako mini verze v heru. Hero a kalkulačka sdílejí stav (posunu v heru, kalkulačka ukazuje totéž).

### Podle mého domu (průvodce ve čtyřech krocích)

**Krok 1 · Co chcete udělat?** Zaškrtávací karty, po zaškrtnutí se rozbalí vstup.

| Karta | Vstup | Výchozí | Strop |
|---|---|---|---|
| Zateplení fasády | m² | 150 | × 3 500 |
| Zateplení střechy | m² | 100 | × 3 500 |
| Zateplení stropu pod půdou | m² | 80 | × 2 000 |
| Podlaha na terénu | m² | 70 | × 5 000 |
| Okna a dveře | m² (nápověda: běžné okno má asi 2 m²; přepínač „zadat počet oken", × 2) | 25 | × 12 000 |
| Venkovní žaluzie, rolety | m² (jen když je zaškrtnutá okna nebo fasáda) | 15 | × 3 000 |
| Nové topení | výběr z osmi zdrojů (viz konstanty) | TČ vzduch–voda | fixní částka |
| Ohřev vody | ano/ne | — | 100 000 |
| Fotovoltaika | kWp (3–15, krok 0,5) a baterie v kWh (min. = kWp) | 5 + 5 | 25 000 × kWp + 15 000 × kWh, max. 400 000 |
| Větrání s rekuperací | ano/ne | — | 200 000 |
| Teplo z odpadní vody | ano/ne | — | 100 000 |
| Zelená střecha | m² | 40 | × 2 000, max. 150 000 |
| Dešťová voda | ano/ne | — | 100 000 |
| Šedá voda | ano/ne | — | 150 000 |

Neznám metry: tlačítko **„Odhadnout z velikosti domu"**. Zadá podlahovou plochu a počet podlaží, kalkulačka doplní hrubý odhad (viz vzorce) a řekne, že přesná čísla změří odborník.

**Krok 2 · Jeden dotaz na rozsah.**
„Děláte celkové zateplení domu?" Ano → komplexní (strop 2 000 000 Kč). Ne → dílčí (strop 750 000 Kč).
Kalkulačka sama navrhne: když jsou zaškrtnuté aspoň fasáda + okna + (střecha nebo strop), nabídne „Vypadá to na celkovou renovaci" a přepne.

**Krok 3 · Kolik to bude stát doopravdy?** (nepovinné)
Pole „Máte nabídku od firmy? Zadejte celkovou cenu." Když je prázdné, počítá se, že cena = součet stropů. Když je vyplněné, ukáže se rozdíl k dofinancování.

**Krok 4 · Výsledek** (viz kap. 4).

## 2. Konstanty

```js
const NZU = {
  verze: 'Závazné pokyny NZÚ RD, v1.1, platné od 24. 6. 2026',
  minUver: 100000,
  maxDilci: 750000,
  maxKomplexni: 2000000,
  m2: { stena: 3500, strecha: 3500, strop: 2000, zemina: 5000, okna: 12000, stineni: 3000 },
  zdroj: {
    'kotel-bio': 200000, 'kotel-bio-plus': 300000, 'kamna': 100000, 'kamna-aku': 200000,
    'tc-vzduch-vzduch': 200000, 'tc-vzduch-voda': 350000, 'tc-zeme-voda': 400000, 'czt': 100000
  },
  voda: 100000,
  fve: { kwp: 25000, kwh: 15000, max: 400000, minKwp: 3 },
  vzt: 200000,
  odpadniVoda: 100000,
  zelenaStrecha: { m2: 2000, max: 150000 },
  destovka: 100000,
  sedaVoda: 150000,
  doba: { do500: 10, nad500: 15, zajistenyKomplexni: 25 },
  hranice: 500000
};
```

Konstanty držet v jednom souboru s datem verze. Při změně pokynů se mění jen tady.

## 3. Vzorce

```
stropOpatreni  = součet stropů zaškrtnutých karet (FVE a zelená střecha se svým vlastním maximem)
stropProgramu  = komplexní ? 2 000 000 : 750 000
uverNZU        = min(stropOpatreni, stropProgramu, cenaRealizace || ∞)
                 zaokrouhlit dolů na celé tisíce
dofinancovani  = max(0, cenaRealizace − uverNZU)

maxDoba        = uverNZU ≤ 500 000 ? 10 : 15
                 (+ volba 25 let jen při komplexní a zaškrtnutém „nižší příjem + zástava domu")
doba           = posuvník 3 … maxDoba, výchozí maxDoba

splatkaNZU     = uverNZU / (doba × 12)
splatkaBezna   = anuita(uverNZU, sazbaRef, doba)        // stejná funkce jako v mortgage-engine
urokyStat      = splatkaBezna × doba × 12 − uverNZU
rozdilMesicne  = splatkaBezna − splatkaNZU

splatkaDofin   = anuita(dofinancovani, sazbaRef, dobaDofin)   // dobaDofin výchozí 15
celkemMesicne  = splatkaNZU + splatkaDofin

usporaEnergii  = (rocniNakladyEnergie × usporaProcent) / 12   // nepovinné
cistaZatez     = celkemMesicne − usporaEnergii
```

- **Hranice 500 000 Kč:** závazné pokyny (čl. 2.3 k) říkají „do 10 let u úvěrů do 500 000 Kč včetně" a „do 15 let u úvěrů nad 500 000 Kč". Přehled na webu programu podle předané rešerše uvádí „od 500 tis. do 2 mil. 15 let", což je u přesně 500 000 Kč nejednoznačné. **Kalkulačka se řídí pokyny: přesně 500 000 Kč = 10 let, 500 001 Kč a víc = 15 let** (kontrolní případy 3 a 4). Kdyby novější verze pokynů hranici změnila, mění se jen konstanta `hranice` a tato poznámka.
- `sazbaRef` se čte ze stejného místa jako na `/hypotecnikalkulacka/` (`data-ref-uver`, zdroj `scripts/rates/rates-snapshot.json`). Uživatel ji může přepsat („S jakou sazbou srovnat?"). U čísla vždy popisek „srovnání s úvěrem za X % ročně".
- Když je `uverNZU < 100 000`: hláška „Program půjčuje od 100 000 Kč. Přidejte další opatření, nebo se podívejte na běžný úvěr." Výsledek se neukáže.
- Když `stropOpatreni > stropProgramu`: řádek „Součet stropů je X Kč, program ale půjčí nejvýš Y Kč."
- Když je to dílčí a strop je nad 750 000: nabídnout přepnutí na celkovou renovaci.
- Baterie menší než výkon panelů: vstup se sám dorovná a ukáže se „Baterie je povinná, nejméně tolik kWh, kolik je kWp."
- Zdroj tepla „plynový kotel" v nabídce je, ale se stropem 0 a větou „Na plynový kotel program nepůjčuje."
- U karet zateplení přepínač „Udělám svépomocí": strop zůstává, ale ukáže se „Úvěr pokryje jen materiál na fakturu, ne vaši práci." (Fond svépomoc u zateplení připouští, vlastní práce ale není uznatelný výdaj, čl. 7.1 h.)

**Odhad ploch z velikosti domu** (jen orientační, vždy s upozorněním):

```
pudorys      = podlahovaPlocha / podlazi
obvod        = 4 × √pudorys
fasada       = obvod × 2,8 × podlazi × 0,85      // 15 % zabírají okna a dveře
okna         = obvod × 2,8 × podlazi × 0,15
strop        = pudorys
zemina       = pudorys
```

**Odhad úspory energií** (nepovinný blok „Kolik ušetříte na energiích"):

- Vstup: „Kolik ročně platíte za topení a ohřev vody?" (Kč)
- Posuvník úspory: 10–70 %, výchozí 30 % u komplexní (to je minimum, které program vyžaduje), 15 % u dílčí.
- Popisek: „Skutečnou úsporu spočítá energetický specialista. Tohle je váš odhad, ne slib."

Žádné tvrdé číslo typu „ušetříte 60 %" kalkulačka sama neříká.

## 4. Výsledek

Tři velká čísla vedle sebe (na mobilu pod sebou), pod nimi graf a rozpad.

| Dlaždice | Nadpis | Hodnota | Popisek |
|---|---|---|---|
| písková | Můžete si půjčit bez úroku | **1 956 000 Kč** | strop podle pravidel programu |
| inkoustová | Splácíte | **10 867 Kč měsíčně** | 15 let, vrátíte 1 956 000 Kč |
| bílá, číslo barvou `--pine` | Úroky za vás zaplatí stát | **975 254 Kč** | proti úvěru za 5,79 % ročně |

**Graf (vodorovné pruhy, stejné jako infografika 1 na stránce):**

```
Běžný úvěr   [ jistina ][ úrok – platíte vy ]     16 285 Kč měsíčně
Úvěr z NZÚ   [ jistina ]┊ úrok – platí stát ┊     10 867 Kč měsíčně
```

Barvy: jistina `--ink`, úrok placený klientem `--clay`, úrok placený státem `--pine` čárkovaně. Čísla přímo v pruzích, ne v legendě.

**Rozpad po opatřeních** (rozbalovací): tabulka opatření, výpočet, strop.

**Když je dofinancování > 0, čtvrtý blok:**

> Rekonstrukce stojí o **420 000 Kč** víc, než pokryje úvěr bez úroku. Běžný úvěr na zbytek by stál asi **3 497 Kč** měsíčně. Dohromady **14 364 Kč** měsíčně.
> [Spočítat podrobně](/hypotecnikalkulacka/#splatka)

**Když je vyplněná úspora energií:**

> Na energiích ušetříte podle vašeho odhadu asi **3 000 Kč** měsíčně. Z rozpočtu vám tedy reálně ubyde **7 867 Kč**.

**Rychlá otázka „Unesu to?"** (dva vstupy, nepovinné):

- Čistý měsíční příjem domácnosti
- Kolik teď měsíčně splácíte (hypotéka, půjčky, leasing)

Výstup jednou větou podle podílu všech splátek na příjmu:

| Podíl | Text |
|---|---|
| do 35 % | „Splátky by braly asi X % příjmu. To banky obvykle berou. Ověřím to přesně." |
| 35–50 % | „Splátky by braly asi X % příjmu. Je to na hraně, záleží na bance a počtu lidí v domácnosti. Stojí za to to probrat." |
| nad 50 % | „Splátky by braly asi X % příjmu. Takhle to většina bank neschválí. Pomůže delší doba, spolužadatel nebo menší rozsah. Zavolejte, projdeme možnosti." |

Vždy s dovětkem: „Je to hrubé vodítko, ne posouzení banky."

**Pod výsledkem věta, která hlídá očekávání:**

> Výpočet je orientační. Skutečný strop určí podklady od odborníka a rozhodnutí fondu, úvěr schvaluje banka podle vašich příjmů. Úvěr nikdy nepřekročí skutečnou cenu prací.
>
> Úvěr poskytují stavební spořitelny a má dvě fáze (nejdřív meziúvěr se spořením, potom úvěr). Skutečná splátka se proto může o desítky korun lišit.

Podklad k té větě: ČSOB Stavební spořitelna uvádí u 2 000 000 Kč na 15 let splátku 11 200 Kč (prosté dělení dává 11 111 Kč), Modrá pyramida u 1 000 000 Kč na 15 let 5 556 Kč (shoda). Kalkulačka počítá prostým dělením a rozdíl přiznává větou výše.

## 5. Akce pod výsledkem

1. **Poslat výpočet na e-mail.** Jedno pole (e-mail) + souhlas. Odešle se přes stávající `sendLead` s `typ: "nzu-vypocet"` a shrnutím. Spouští e-mailovou sérii C (soubor 06).
2. **Ověřit, jestli mi banka půjčí.** Otevře stávající dialog `#kontakt-okno` s předmětem „Nová zelená úsporám: úvěr bez úroku" a zaškrtnutým „Přiložit můj výpočet". První volba v dialogu je rezervace v Aidvisoře.

Lepicí lišta dole na mobilu (`.dsum`): „Splátka **10 867 Kč** · stát zaplatí **975 254 Kč** · [Ověřit]".

## 6. Shrnutí do poptávky (`window.MM_summary`)

Text, který se přiloží k poptávce a přijde vám do Aidvisory:

```
NZÚ kalkulačka (v1.1 pokynů)
Rozsah: celková renovace
Opatření: fasáda 160 m², strop 80 m², okna 28 m², podlaha 70 m², TČ vzduch–voda, FVE 5 kWp + 5 kWh
Strop úvěru: 1 956 000 Kč
Doba: 15 let · splátka 10 867 Kč
Úroky hrazené státem: 975 254 Kč (srovnání 5,79 %)
Cena realizace podle klienta: 2 376 000 Kč · dofinancovat 420 000 Kč
Příjem domácnosti: 62 000 Kč · stávající splátky 9 500 Kč · podíl splátek 38 %
Energie: 90 000 Kč ročně, odhad úspory 40 %
```

Díky tomu víte před hovorem, o čem mluvit.

## 7. Texty nápověd (malé „i" u pojmů)

| Pojem | Nápověda |
|---|---|
| Strop úvěru | Nejvyšší částka, ze které za vás stát zaplatí úroky. Počítá se z metrů a opatření. |
| Splátka | Kolik pošlete bance každý měsíc. |
| Jistina | To, co jste si půjčili. Tuhle část vracíte vždycky. |
| Úrok | Cena za půjčení peněz. Tady ji platí stát. |
| RPSN | Kolik vás úvěr stojí za rok celkem, v procentech. Tady nula. |
| Bonita | Jestli vám podle příjmů a dluhů banka půjčí. |
| Zástava | Dům ručí za úvěr. U úvěru na 25 let je nutná. |
| kWp | Výkon panelů. Běžný dům mívá 5 až 10 kWp. |
| Celková renovace | Zateplujete celý dům najednou a po opravě spotřebuje aspoň o 30 % míň energie. |

## 8. Kontrolní případy (pro testy)

| # | Vstup | Očekávaný výsledek |
|---|---|---|
| 1 | Rychle: 1 000 000 Kč, 15 let, ref. 5,79 % | splátka 5 556 · běžná 8 326 · úroky stát 498 596 |
| 2 | Rychle: 300 000 Kč, 10 let, 5,79 % | 2 500 · 3 299 · 95 888 |
| 3 | Rychle: 500 000 Kč | max. doba 10 let |
| 4 | Rychle: 510 000 Kč | max. doba 15 let |
| 5 | Komplexní: fasáda 160, strop 80, okna 28, zemina 70, TČ vzduch–voda, FVE 5+5 | strop 1 956 000 · 15 let: 10 867 · 25 let: 6 520 · úroky 975 254 |
| 6 | Dílčí: TČ vzduch–voda + FVE 8+8 | strop 670 000 · 15 let: 3 722 · úroky 334 060 |
| 7 | Dílčí: TČ země–voda + FVE 10+10 | součet 800 000 → omezeno na 750 000 + nabídka celkové renovace |
| 8 | FVE 15 kWp + 15 kWh | 600 000 → omezeno na 400 000 |
| 9 | FVE 5 kWp + 3 kWh | baterie se dorovná na 5 kWh |
| 10 | Komplexní: součet 2 400 000 | uver 2 000 000 + hláška o stropu |
| 11 | Okna 5 m² samotná | 60 000 → pod minimem, hláška |
| 12 | Strop 1 956 000, cena realizace 1 500 000 | úvěr 1 500 000 (nesmí překročit cenu) |
| 13 | Strop 1 956 000, cena realizace 2 376 000, ref. 5,79 %, 15 let | dofinancování 420 000, jeho splátka 3 497 |
| 14 | Zelená střecha 100 m² | 200 000 → omezeno na 150 000 |

Čísla 1, 2, 5, 6, 13 jsou přepočítaná (anuita s měsíčním úročením, zaokrouhleno na celé koruny).

## 9. Co kalkulačka záměrně nedělá

- Neslibuje schválení ani konkrétní banku.
- Nepočítá úsporu energií sama od sebe.
- Neukazuje památkové sazby (5 000 / 18 000 Kč/m²). Kdo má památkově chráněný dům, dostane větu „Pro památkově chráněné domy platí jiné stropy, zavolejte."
- Nehlídá minimum jednotlivých spořitelen. Program půjčuje od 100 000 Kč, ČSOB Stavební spořitelna až od 150 000 Kč. U částek 100 000 až 149 999 Kč ukázat poznámku „Ne každá spořitelna půjčuje takhle malou částku."
- Volbu 25 let nabízet s výhradou: na stránkách spořitelen je k 2. 12. 2026 nejdéle 15 let. U volby 25 let proto vždy věta „Tuhle variantu musím u spořitelny ověřit."
- Neřeší 4. příjmový decil výpočtem. U volby 25 let je jen zaškrtnutí a věta „Platí pro domácnosti s nižším příjmem a se zástavou domu. Ověřím, jestli se to týká vás."
