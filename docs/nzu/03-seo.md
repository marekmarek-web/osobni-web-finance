# 03 · SEO: architektura, klíčová slova, metadata, schéma

**Upozornění k datům:** rešerše neměla přístup k nástrojům na hledanost (Sklik, Marketing Miner, Google Trends) ani k živým výsledkům vyhledávání. Fráze níže jsou buď doložené z titulků a adres existujících článků (**D**), nebo navržené (**N**). Pořadí neznamená hledanost. Před psaním podpůrných článků si hledanost ověřte v Skliku (Návrh klíčových slov, zdarma) a seřaďte podle ní. Export ze Search Console tohoto webu jsem neměl, žádný rozbor skutečných dotazů tedy neproběhl (postup v kap. 10.1).

## 1. Co konkurence nedělá (a kde je místo)

Ve výsledcích se objevují tři typy stránek:

- **Úřady a banky** (novazelenausporam.cz, kb.cz): přesné, ale úřední jazyk, žádný výpočet pro konkrétní dům.
- **Média** (Seznam Zprávy, e15, Novinky, Blesk, banky.cz, ceskestavby.cz): zprávy o změně, rychle zastarávají, neodpovídají „kolik budu platit já".
- **Prodejní weby** (dotační agentury, instalační firmy): některé pořád prodávají „Oprav dům po babičce 2026 až 1 000 000 Kč", ačkoli program skončil v listopadu 2025.

Nenašla se žádná nezávislá **kalkulačka, která z m² a opatření spočítá strop úvěru, splátku a kolik úroků zaplatí stát**. To je hlavní příležitost: nástroj, na který se bude odkazovat, plus poctivé vysvětlení.

## 2. Architektura

```
/nova-zelena-usporam/                 PILÍŘ + kalkulačka (fáze 1)
/oprav-dum-po-babicce/                srovnání „tehdy a dnes" (fáze 1)
/nova-zelena-usporam/zatepleni/       podle opatření (fáze 2)
/nova-zelena-usporam/okna/
/nova-zelena-usporam/tepelne-cerpadlo/
/nova-zelena-usporam/fotovoltaika/
/nova-zelena-usporam/podminky/        co ověřit před objednáním projektu (fáze 2, zadání v kap. 11)
/nova-zelena-usporam/jak-zadat/       postup krok za krokem (fáze 2)
/uver-na-rekonstrukci/                hypotéka vs. stavební spoření vs. NZÚ (fáze 2)
/slovnik/                             úrok, RPSN, jistina, bonita, zástava… (fáze 3)
```

Proč `/nova-zelena-usporam/` a ne `/bezurocny-uver/`: lidé hledají název programu, „bezúročný úvěr" se k němu přidává. Název v adrese, „bezúročný úvěr" v titulku a H1.

Fáze 1 stačí ke spuštění. Fáze 2 stavte jen s vlastním obsahem (konkrétní stropy, modelový výpočet, časté chyby u daného opatření), ne jako přepsaný pilíř.

**Městské a krajské stránky nedělat hromadně.** Stránky typu „dotace na zateplení Brno" s vyměněným názvem města jsou pro vyhledávače tenký obsah a web poškodí. Celostátní dosah řekněte jednou větou na pilíři („Vyřizuji online po celé České republice") a ve schématu `areaServed`. Krajská stránka má smysl, až budete mít k danému kraji něco vlastního (realizace, partner, recenze).

## 3. Mapa klíčových slov

### Pilíř `/nova-zelena-usporam/`

| Skupina | Fráze |
|---|---|
| Hlavní | nová zelená úsporám 2026 (D), nová zelená úsporám bezúročný úvěr (D), bezúročný úvěr rodinný dům (D), nová zelená úsporám půjčka (D), nzú úvěr (N) |
| Kolik | kolik si můžete půjčit nová zelená úsporám (D), nová zelená úsporám kalkulačka (N), bezúročný úvěr 25 let (D), splátka bezúročného úvěru (N) |
| Podmínky | nová zelená úsporám 2026 podmínky (N), podmínky bezúročné půjčky (D), nová zelená úsporám pro důchodce (D), trvalý pobyt nová zelená úsporám (N) |
| Zmatení dotace/úvěr | dotace nebo půjčka nová zelená úsporám (N), bezúročná půjčka od státu (N), kdo platí úroky bezúročná půjčka (D jako otázka) |
| Opatření | dotace na zateplení 2026 (N), dotace na výměnu oken (D), dotace na tepelné čerpadlo (D), dotace fotovoltaika 2026 (D), dotace na zateplení střechy (D) |
| Postup | renovační pas (D), energetický specialista nová zelená úsporám (D), jak požádat o bezúročný úvěr (N) |

Slovo „dotace" na stránce být musí, protože ho lidé hledají. Vždy v otázce nebo se zpřesněním („Dotace na zateplení v roce 2026 už není dotace, ale úvěr bez úroku").

### `/oprav-dum-po-babicce/`

oprav dům po babičce 2026 (N), oprav dům po babičce podmínky (D), oprav dům po babičce zrušeno / skončil (N), oprav dům po babičce kolik peněz (D), oprav dům po babičce úvěr (N), oprav dům po babičce majetková podmínka (D), dům po babičce rekonstrukce (N), zdědil jsem dům co teď (N)

### `/uver-na-rekonstrukci/`

hypotéka na rekonstrukci (D), půjčka na rekonstrukci domu bez zástavy (D), úvěr na rekonstrukci bez zástavy nemovitosti (D), úvěr ze stavebního spoření na rekonstrukci (N), úvěr na kofinancování dotace (D)

### `/slovnik/`

co je RPSN (D), jak vypočítat úrok z úvěru (D), výpočet splátky úvěru (D), co je jistina (N), co je bonita (N), co je zástavní právo (N), kompenzace úroků (N)

## 4. Titulky, popisy, H1

| Stránka | `<title>` (do ~60 znaků) | `meta description` (do ~155 znaků) | H1 |
|---|---|---|---|
| Pilíř | Nová zelená úsporám 2026: úvěr bez úroku + kalkulačka | Stát platí úroky, vy vracíte jen to, co si půjčíte. Spočítejte si strop úvěru až 2 mil. Kč, měsíční splátku a ověřte, jestli vám banka půjčí. | Opravte dům na úvěr, ze kterého úroky zaplatí stát. |
| Babička | Oprav dům po babičce 2026: co platí místo dotace | Program skončil 10. 11. 2025. Místo dotace je úvěr bez úroku až 2 mil. Kč. Srovnání tehdy a dnes, splátky a postup pro ty, kdo o dotaci stáli. | Oprav dům po babičce skončil. Tady je, co platí dnes. |
| Zateplení | Dotace na zateplení 2026: 3 500 Kč/m² bez úroku | Zateplení fasády, střechy a podlahy přes Novou zelenou úsporám. Stropy na m², podmínky, splátka a co program neuzná. | Zateplení domu v roce 2026: místo dotace úvěr bez úroku. |
| Okna | Dotace na okna 2026: 12 000 Kč/m² bez úroku | Výměna oken a dveří na úvěr bez úroku z Nové zelené úsporám. Kolik na m², jaká okna projdou a kolik budete splácet. | Nová okna a dveře na úvěr bez úroku. |
| Tepelné čerpadlo | Dotace na tepelné čerpadlo 2026: až 400 000 Kč | Tepelné čerpadlo na úvěr bez úroku: 200–400 tis. Kč podle typu. Podmínky, co musí pryč a splátka od 1 667 Kč měsíčně. | Tepelné čerpadlo na úvěr, ze kterého úroky platí stát. |
| Fotovoltaika | Dotace na fotovoltaiku 2026: až 400 000 Kč bez úroku | 25 000 Kč za kWp a 15 000 Kč za kWh baterie, nejvýš 400 tis. Kč. Baterie je povinná. Spočítejte si splátku. | Fotovoltaika s baterií na úvěr bez úroku. |
| Podmínky (fáze 2) | Bezúročný úvěr NZÚ: podmínky, splátka a postup \| Marek Marek | Kdo na úvěr bez úroku dosáhne, co rozhoduje fond a co banka a co si ověřit dřív, než zaplatíte za projekt. | Bezúročný úvěr na rekonstrukci: co ověřit před objednáním projektu |
| Úvěr na rekonstrukci | Úvěr na rekonstrukci domu: 3 cesty a kolik stojí | Hypotéka, úvěr ze stavebního spoření a bezúročný úvěr NZÚ vedle sebe. Splátky, zástava a kdy co dává smysl. | Čím zaplatit rekonstrukci: tři cesty a jejich cena. |

„Splátka od 1 667 Kč" u čerpadla = 200 000 Kč na 10 let. Každé takové číslo na stránce potřebuje reprezentativní příklad (viz soubor 04, sekce 13).

Rok v titulku držte aktuální. V lednu 2027 přepsat na 2027, pokud program běží beze změny.

## 5. Pravidla pro obsah stránky

1. **Odpověď v první větě.** Každá sekce začíná větou, která obstojí sama („Úvěr vracíte celý, úroky za vás platí stát."). Pomáhá to lidem i vyhledávačům a AI přehledům, které citují úryvky.
2. **Nadpisy jako otázky**, které lidé skutečně píšou („Musím vrátit celou částku?", „Kdo platí úroky?", „Můžu to spojit s hypotékou?").
3. **Čísla v HTML tabulkách**, ne v obrázcích. Infografika je SVG s textem, ne PNG s vypáleným písmem.
4. **Datum poslední aktualizace** viditelně nahoře i dole + zdroj („Závazné pokyny NZÚ RD, verze 1.1, platné od 24. 6. 2026"). U tématu, kde zastaralé weby prodávají zrušený program, je to konkurenční výhoda.
5. **Seznam změn** dole („2. 12. 2026: stránka spuštěna"). Při změně pokynů doplnit.
6. **Autor**: jméno, fotka, registrace u ČNB, odkaz na „O mně". U finančních témat vyhledávače váží, kdo to píše.
7. **Odkazy ven** na primární zdroje (novazelenausporam.cz, registr ČNB). Stránka, která odkazuje na zdroj, působí důvěryhodněji než ta, která ho skrývá.
8. **Žádný text schovaný jen pro vyhledávače.** Otázky a odpovědi v `<details>` jsou v pořádku, používáte je už teď.

## 6. Strukturovaná data (JSON-LD)

Na pilíř čtyři bloky. Čísla jsou ze závazných pokynů.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.marek-marek.cz/nova-zelena-usporam/#page",
      "url": "https://www.marek-marek.cz/nova-zelena-usporam/",
      "name": "Nová zelená úsporám 2026: úvěr bez úroku + kalkulačka",
      "inLanguage": "cs",
      "datePublished": "2026-12-02",
      "dateModified": "2026-12-02",
      "author": { "@id": "https://www.marek-marek.cz/#marek" },
      "about": { "@id": "https://www.marek-marek.cz/nova-zelena-usporam/#uver" }
    },
    {
      "@type": "LoanOrCredit",
      "@id": "https://www.marek-marek.cz/nova-zelena-usporam/#uver",
      "name": "Zvýhodněný úvěr Nová zelená úsporám pro rodinné domy",
      "description": "Úvěr na renovaci rodinného domu, u kterého úroky hradí Státní fond životního prostředí ČR. Poskytují spolupracující banky a stavební spořitelny.",
      "loanType": "Úvěr na renovaci bydlení",
      "currency": "CZK",
      "amount": { "@type": "MonetaryAmount", "currency": "CZK", "minValue": 100000, "maxValue": 2000000 },
      "annualPercentageRate": 0,
      "loanTerm": { "@type": "QuantitativeValue", "maxValue": 25, "unitCode": "ANN" },
      "areaServed": { "@type": "Country", "name": "Česká republika" },
      "broker": { "@id": "https://www.marek-marek.cz/#marek" }
    },
    {
      "@type": ["Person", "FinancialService"],
      "@id": "https://www.marek-marek.cz/#marek",
      "name": "Marek Marek",
      "jobTitle": "Finanční poradce, vázaný zástupce",
      "telephone": "+420778511166",
      "email": "kontakt@marek-marek.cz",
      "url": "https://www.marek-marek.cz/",
      "address": { "@type": "PostalAddress", "streetAddress": "Jana z Dražic 99", "addressLocality": "Roudnice nad Labem", "addressCountry": "CZ" },
      "areaServed": { "@type": "Country", "name": "Česká republika" }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Úvod", "item": "https://www.marek-marek.cz/" },
        { "@type": "ListItem", "position": 2, "name": "Nová zelená úsporám", "item": "https://www.marek-marek.cz/nova-zelena-usporam/" }
      ]
    }
  ]
}
```

Plus `FAQPage` generovaná ze stejných otázek, které jsou vidět na stránce (soubor 04, sekce 12). Text ve schématu musí odpovídat viditelnému textu slovo od slova. Google dnes rozbalené otázky ve výsledcích zobrazuje jen vybraným webům, schéma ale pořád pomáhá Seznamu a AI vyhledávačům pochopit obsah.

`annualPercentageRate: 0` platí jen v rámci podporovaného limitu a doby; ve viditelném textu to tak musí být řečeno.

Hodnocení (`aggregateRating`) do schématu **nedávat**, pokud recenze nejsou sbírané přímo na tomto webu. Hodnocení z Googlu a Firmy.cz nechte jako odkaz, jak je to teď.

## 7. Interní odkazy

| Odkud | Kam | Text odkazu |
|---|---|---|
| Úvod, sekce „Tři otázky" | pilíř | „Kolik by stála oprava domu bez úroků?" (čtvrtá dlaždice) |
| Hlavní menu → Nástroje | pilíř | „Úvěr bez úroku na opravu domu · Nová zelená úsporám" |
| Patička → Nástroje | pilíř | „Nová zelená úsporám" |
| `/hypotecnikalkulacka/`, sekce „Kupujete, nebo prodáváte?" | pilíř | „Kupujete starší dům? Na opravu jde úvěr bez úroku." |
| `/reality/` | pilíř | „Dům k rekonstrukci: kolik by stála oprava bez úroků" |
| `/podnikatele/`, `/podnikatelelp/` | pilíř, kotva `#podnikatele` | „Bydlíte v domě postaveném před 2013? Úroky z opravy zaplatí stát." |
| pilíř | `/hypotecnikalkulacka/#splatka` | „Zbytek rekonstrukce: spočítat běžný úvěr" |
| pilíř | `/oprav-dum-po-babicce/` | „Čekali jste na Oprav dům po babičce?" |
| babička | pilíř `#kalkulacka` | „Spočítat, kolik by to bylo dnes" |
| každá podstránka | pilíř `#kalkulacka` | „Spočítat můj dům" |

Doplnit do `sitemap.xml` a u pilíře i babičky nastavit `lastmod` při každé úpravě.

## 8. Mimo web

1. **Firmy.cz** (máte 5,0 a 4. místo v kraji): doplnit službu a klíčová slova „Nová zelená úsporám, bezúročný úvěr, úvěr na rekonstrukci".
2. **Google profil firmy**: příspěvek s odkazem na kalkulačku, služba přidat.
3. **Seznam Webmaster a Google Search Console**: po nasazení odeslat novou adresu k indexaci.
4. **Zpětné odkazy z míst, kde to dává smysl**: partneři (odkaz „financování zajišťuje…"), obecní weby (článek ve zpravodaji bývá i online), regionální média („roudnický poradce udělal kalkulačku na úvěr bez úroku").
5. **Kalkulačka jako důvod k odkazu.** Novináři a blogeři odkazují na nástroje, ne na prodejní stránky. Při oslovení médií nabízejte kalkulačku a modelové výpočty.
6. **Vložitelný widget** pro partnery (později): malá verze kalkulačky s odkazem zpět.

## 9. Plán podpůrných článků (fáze 2–3)

Každý článek odpovídá na jednu otázku a končí odkazem na kalkulačku. Otázky jsou z titulků a perexů existujících článků, takže se na ně lidé ptají.

| # | Otázka / název | Cílová fráze |
|---|---|---|
| 1 | Dotace, nebo půjčka? Kdo v roce 2026 dostane co | kdo dostane dotaci a kdo půjčku |
| 2 | Musím vrátit celou částku? Jak funguje úvěr bez úroku | kdo platí úroky bezúročná půjčka |
| 3 | Můžu spojit hypotéku s bezúročným úvěrem? | hypotéka a nová zelená úsporám |
| 4 | Nejdřív zateplit, nebo tepelné čerpadlo? | zateplení nebo tepelné čerpadlo |
| 5 | Zdědil jsem dům: opravit, nebo prodat? | zdědil jsem dům co teď |
| 6 | Renovační pas: co to je, kolik stojí a kdo ho vystaví | renovační pas cena |
| 7 | Banka mi úvěr neschválila. Co teď? | zamítnutý úvěr nová zelená úsporám |
| 8 | Jak poznat dotačního šmejda (a proč firmu na „vyřízení" platit až po bonitě) | energošmejdi dotace |
| 9 | Důchodci a Nová zelená úsporám: úvěr, nebo NZÚ Light? | nová zelená úsporám pro důchodce |
| 10 | OSVČ a majitel s.r.o.: jak doložit příjem pro bezúročný úvěr | úvěr osvč doložení příjmu |
| 11 | Co je RPSN a proč je tady nula | co je rpsn |
| 12 | Kolik zaplatíte za plyn po zavedení emisních povolenek (ETS2) | ets2 plyn domácnosti |

Články 7, 8 a 10 jsou vaše doména a konkurence je nemá.

## 10. Dva reely se SEO postupy: co v nich je a co s tím

**Odkud to vím:** reely jsem sám neotevřel (Instagram je z této session nedostupný). Jejich obsah a navazující rešerši předal 2. 12. 2026 Codex, který přečetl obraz a popisky v přihlášeném prohlížeči, ne úplný zvuk. Beru to jako popis postupu, ne jako ověřená čísla.

### 10.1 Reel edward.builds: export ze Search Console do AI

**Co v něm je:** vyexportovat ze Search Console přehled výkonu za posledních 12 měsíců, nahrát CSV do AI a najít dotazy, na které se web už zobrazuje, ale nemá k nim odpovídající obsah. Pak k nim udělat rešerši a obsah.

**Verdikt: legitimní a užitečné.** Je to běžný rozbor mezer v obsahu, jen zrychlený. Pracuje s vašimi vlastními daty, ne s odhady.

**Stav: neprovedeno.** Export Search Console pro marek-marek.cz nemám, takže žádný rozbor mezer neproběhl a o žádném dotazu z kap. 3 netvrdím, že vám už přináší zobrazení. Priority v kap. 3 a 9 jsou dál hypotéza.

**Co od vás potřebuji, až to budete chtít udělat:**

1. Search Console → Výkon → Výsledky vyhledávání → posledních 12 měsíců → Exportovat. Potřebuji list **Dotazy** i list **Stránky** ze stejného období.
2. Seznam stránek, které na webu už jsou (stačí `sitemap.xml`).

**Jak to vyhodnotím:**

| Krok | Co se dělá |
|---|---|
| Evidence | u každého dotazu prokliky, zobrazení, CTR, průměrná pozice; zapsat období a rozsah exportu |
| Značkové dotazy | „marek marek" a podobné oddělit, zkreslují průměry |
| Párování | ke každému dotazu stránka, která se na něj zobrazuje |
| Rozhodnutí | dotaz má stránku, ale pozici 8–20 → **upravit existující stránku**; dotaz nemá žádnou vhodnou stránku → **nová stránka**; dotaz mimo vaše služby → nechat být |
| Výstup | krátký seznam úprav a nových stránek seřazený podle zobrazení |

**Omezení pro téma NZÚ:** stránky o Nové zelené úsporám na webu zatím nejsou, takže export ukáže mezery hlavně u hypoték, důchodu a firem. Pro NZÚ bude mít smysl až několik týdnů po spuštění pilíře. Do té doby platí postup z druhého reelu (kap. 11).

### 10.2 Reel ericosiu: jeden dotaz, přečíst co se na něj zobrazuje, přidat vlastní pohled

**Co v něm je:** autor tvrdí první místo ve vyhledávání 38 minut po zveřejnění článku na LinkedIn. Postup: vybrat jeden konkrétní dotaz, projít stránky, které se na něj už zobrazují, přidat vlastní pohled, napsat článek a ověřit skutečný výsledek.

**Verdikt po částech:**

- **Postup je v pořádku** a je to totéž, co dělá kap. 1 a 11: jeden dotaz, podívat se, co už existuje, a dodat to, co tam chybí.
- **„První místo za 38 minut" je neověřené tvrzení** a nedá se přenést na váš web ani téma. Nic takového neslibuji a nemělo by to být důvod k rozhodnutí.
- **LinkedIn místo vlastního webu nedoporučuji jako základ.** Poptávky vznikají v kalkulačce na vašem webu. Článek na LinkedIn může později posloužit jako upoutávka s odkazem, ale i on je reklama na úvěr (reprezentativní příklad, schválení compliance). **Žádný příspěvek teď není schválený ani připravený ke zveřejnění.**
- **Přepisovat cizí stránky nestačí.** Smysl má jen to, co ostatní nemají: kalkulačka, rozdělení „co řeší fond, co odborník a co banka", jasná cena služby.

### 10.3 Co k tomu říká Google

Podle zásad Googlu k obsahu vytvořenému s pomocí AI (developers.google.com/search/docs/fundamentals/using-gen-ai-content, podle předané rešerše aktualizováno 1. 12. 2026) je AI na rešerši a strukturu v pořádku, pokud se ověří fakta a text čtenáři něco přináší. Hromadně vyráběný obsah bez přidané hodnoty může spadat pod pravidla o spamu.

Pro vás z toho plyne: texty v této složce vznikly s pomocí AI, proto každé `⚠︎OVĚŘIT` projděte a doplňte vlastní zkušenost (skutečné případy, až budou). A psát málo stránek, každou s něčím vlastním.

### 10.4 Další triky, které se v podobných videích opakují (v těchto dvou reelech nejsou)

| Trik | Verdikt | Co s tím u nás |
|---|---|---|
| Odpověď hned v první větě, nadpisy jako otázky | **Funguje.** Pomáhá lidem, úryvkům ve výsledcích i AI přehledům. | Už je v návrhu (kap. 5, soubor 04). |
| Vlastní nástroj nebo data, na která se odkazuje | **Funguje, nejsilnější věc na seznamu.** | Kalkulačka je přesně tohle. |
| Strukturovaná data (schema.org) | **Funguje jako pomůcka**, není to zkratka na první místo. Rozbalené otázky ve výsledcích Google od roku 2023 ukazuje jen vybraným webům. | Nasadit podle kap. 6, nečekat zázrak. |
| Interní odkazy z existujících stránek | **Funguje**, zadarmo a hned. | Kap. 7. |
| Skutečné recenze, autor s registrací, kontakt, zdroje | **Funguje**, u financí obzvlášť. | Máte, jen to na stránce ukázat. |
| Zmínky a odkazy z důvěryhodných míst (média, obce, partneři) | **Funguje**, pomalé. Pomáhá i tomu, aby vás zmiňovaly AI asistenty. | Kap. 8. |
| Video na stránce (vlastní reel + popis) | **Funguje mírně**, hlavně na čas na stránce a důvěru. | Až budou reely, vložit do sekce „Jak to funguje". |
| Klíčová slova v popisku a v textu na obrazovce reelu | **Funguje.** Instagram hledá podle slov, ne podle hashtagů, a veřejné příspěvky firemních účtů se od léta 2025 mohou objevit i ve vyhledávačích. | Popisek každého reelu začít hledanou větou („Nová zelená úsporám 2026: úvěr bez úroku"). |
| Soubor `llms.txt` „pro AI" | **Neškodí, přínos nedoložený.** Žádný velký vyhledávač nepotvrdil, že ho používá. | Může se přidat za deset minut, priorita nízká. |
| IndexNow (okamžité oznámení změn) | **Funguje pro Seznam a Bing**, Google ho nepoužívá. | Stojí za nasazení, Seznam je v Česku důležitý. |
| Přepsat datum „aktualizováno" bez změny obsahu | **Nefunguje a je to klam.** | Datum měnit jen se skutečnou změnou + seznam změn. |
| Stovky stránek „služba + město" z jedné šablony | **Poškodí.** Vyhledávače to berou jako vstupní stránky bez hodnoty. | Nedělat (kap. 2). |
| Desítky článků vygenerovaných AI naráz | **Poškodí.** Google to od roku 2024 výslovně řadí mezi spam (hromadně vyráběný obsah). | Psát málo, vlastní čísla a zkušenost. |
| Skrytý text nebo skryté pokyny „pro AI" na stránce | **Poškodí**, je to porušení pravidel a u finančního webu i reputační riziko. | Nedělat. |
| Kupované odkazy, výměny odkazů ve velkém, síť vlastních webů | **Poškodí**, dřív nebo později. | Nedělat. |
| Placené články na cizích silných webech jen kvůli odkazu | **Rizikové**, Google to od roku 2024 postihuje i u hostitelského webu. | PR ano, „odkazové" články ne. |
| Klíčová slova nacpaná do názvu firmy na Googlu / Firmy.cz | **Poškodí**, hrozí pozastavení profilu. | Název nechat, doplnit služby a popis. |
| Opakování klíčového slova v každé větě | **Nefunguje** už roky. | Psát normálně. |

Obecné pravidlo, podle kterého si každý další „hack" ověříte sám: **kdyby to viděl zákazník nebo kontrolor z ČNB, vadilo by to?** Když ano, je to trik, který dřív nebo později přestane fungovat. Když ne a zároveň to člověku něco usnadní, je to v pořádku.

## 11. Zadání podstránky `/nova-zelena-usporam/podminky/` (postup z druhého reelu na jednom dotazu)

Tohle není nová strategie, je to upřesnění podstránky, která je v kap. 2 vedená jako fáze 2. Rešerši dotazu předal Codex 2. 12. 2026; nejde o měření pozic ani hledanosti.

| | |
|---|---|
| Pracovní dotaz | „bezúročný úvěr NZÚ podmínky" (**hypotéza, hledanost nezměřena**) |
| Co člověk chce | zjistit, jestli dosáhne, kolik mu banka skutečně půjčí a co si připravit, než zaplatí za dokumentaci |
| `<title>` | Bezúročný úvěr NZÚ: podmínky, splátka a postup \| Marek Marek |
| H1 | Bezúročný úvěr na rekonstrukci: co ověřit před objednáním projektu |
| Výzva k akci | „Prověřit možnosti financování rekonstrukce" → stávající rezervace a dialog `#kontakt-okno`, žádný druhý formulář |

V předaném návrhu titulku bylo „Marek Příbramský". Tento web se jmenuje **Marek Marek** (ověřeno v hlavičce a patičce stránek), proto je titulek upravený.

**Stránky, které se na dotaz našly** (otevřené při předané rešerši):

- novazelenausporam.cz/bezurocny-uver: přehled programu, limity a doby zvýhodnění.
- novazelenausporam.cz/caste-dotazy/bezurocny-uver: otázky a odpovědi fondu.
- kb.cz, podmínky bezúročné půjčky pro rodinné domy: zatím jen úryvek z vyhledávání, neotevřeno. **Neznamená to, že přes KB úvěr sjednáváte.**

**Osnova** (obsah se bere z existujících souborů, nepíše se znovu):

| Část | Obsah | Odkud |
|---|---|---|
| a | Tři oddělené brány: podmínky programu / technické podklady / bonita v bance | 04, sekce 9 (blok „Tři různá ano") |
| b | Dílčí a komplexní renovace, limity | 01, A5 a A6 |
| c | Renovační pas, nebo energetický průkaz a projekt | 01, A5 a A9 |
| d | Modelová splátka jistiny, výslovně bez záruky úvěru | 05, kontrolní případy 1, 2, 5, 6 |
| e | Postup před placením služby | 04, sekce 9 |
| f | Cena soukromé služby oddělená od nulového RPSN úvěru | 02, kap. 3; **čeká na vaše odpovědi k ceně** |
| g | Kontrolní seznam a konzultace | 06, e-mail E1 (co si připravit) |

**Čím se má lišit od stránek fondu a banky:** přehled „co řeší fond, co odborník a co banka", srozumitelná cena a podmínky služby, nezávazný modelový příklad. Jestli to nikdo jiný nemá, jsem neověřoval; na stránce to tak netvrdit.

**Otázky na stránku** (odpovědi podle závazných pokynů):

- **Zaručuje schválení od fondu i úvěr?** Ne. Rozhodnutí ministra stanoví nejvyšší možnou částku, o úvěru rozhoduje banka podle vašich příjmů a může půjčit méně nebo vůbec (čl. 2.3 e–g). Banku jde podle webu programu oslovit předem `⚠︎OVĚŘIT`.
- **Stačí na okna renovační pas?** U dílčího opatření ano: renovační pas, záznam o návštěvě odborníka na místě a fotografie současného stavu (čl. 4.1). Energetický průkaz a projekt jsou potřeba až u celkové renovace.
- **Proč na samotnou fotovoltaiku nedostanu 750 tisíc?** 750 000 Kč je strop pro součet všech dílčích opatření na domě. Fotovoltaika má vlastní strop: 25 000 Kč za kWp a 15 000 Kč za kWh baterie, nejvýš 400 000 Kč, a nikdy víc, než kolik skutečně stála (čl. 3.2.3.1, 2.4 h).
- **Co když mi banka úvěr neschválí?** Bez úvěru není podpora. Rezervované peníze propadají po 12 měsících od rozhodnutí a žádá se znovu (čl. 2.3 n). Co se stane se zaplacenou zálohou za projekt: `{{DOPLNIT PODLE SKUTEČNÝCH OBCHODNÍCH PODMÍNEK PARTNERA, NEVYMÝŠLET}}`.

**Vztah k pilíři:** pilíř cílí na název programu a kalkulačku, tato stránka na slovo „podmínky". Vzájemně se odkazují, každá má vlastní kanonickou adresu. Jestli má podstránka vůbec vzniknout, nebo stačí posílit sekce 5 a 9 pilíře, rozhodněte až podle dat ze Search Console (kap. 10.1).
