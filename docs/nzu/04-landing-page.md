# 04 · Landing page `/nova-zelena-usporam/`: stavba a hotové texty

Texty jsou psané k přímému použití. Hlas je stejný jako na zbytku webu: první osoba, krátké věty, čísla místo přídavných jmen, poctivě i to nepříjemné. Značka `⚠︎OVĚŘIT` znamená údaj mimo závazné pokyny, který je před zveřejněním potřeba potvrdit (seznam je v `00-README.md`). Značka `{{…}}` je místo, kam doplníte údaj od partnera.

Modelové výpočty počítají srovnání se sazbou **5,79 % ročně**, což je dnešní referenční sazba hypotéky na webu (`data-ref`). Na stránce se číslo bere živě ze stejného zdroje, v textech níže je jen pro představu.

## Zásady vzhledu (aby to nebyl slop)

- Používá `site.css` a tokeny webu: papír, inkoust, zlatá tečka. **Žádná zelená „eko" paleta, žádné lístečky, žádné fotky domů z fotobanky.** Zelená `--pine` jen jako barva „tohle platí stát" v grafech, `--clay` pro „tohle byste platili vy".
- Jedno velké číslo na sekci. Infografiky jsou SVG nebo HTML s živým textem, mění se podle kalkulačky.
- Dlaždice `.tile` (písková, bílá, inkoustová, zlatá) ve stejném rytmu jako `/hypotecnikalkulacka/`.
- Dům: použít stávající 3D model z `assets/js/dum3d.js` s klikacími body (střecha, fasáda, okna, podlaha, čerpadlo, panely, větrání). Když to nepůjde rozumně, jednoduchý čárový SVG řez domem.
- Žádné odpočty, vyskakovací okna, „zbývá 7 míst". Naléhavost jen skutečná.
- Mobil první: kalkulačka musí jít ovládat palcem, výsledek přilepený dole (`.dsum`, už existuje).
- Nahoře i dole datum aktualizace a zdroj.

## Pořadí sekcí

| # | Sekce | id | Účel |
|---|---|---|---|
| 1 | Hero s mini výpočtem | — | pochopit za 5 sekund + první akce |
| 2 | Jak to funguje | `jak` | úrok lidsky, jedna infografika |
| 3 | Kalkulačka | `kalkulacka` | hlavní akce, zdroj poptávek |
| 4 | Na co jde půjčit | `na-co` | dům s body + tabulka stropů |
| 5 | Pro koho ano, pro koho ne | `pro-koho` | kvalifikace, důvěra |
| 6 | Tři háčky | `hacky` | poctivost = rozdíl proti konkurenci |
| 7 | Malá, nebo velká oprava | `rozsah` | dílčí vs. komplexní |
| 8 | Tři modelové domy | `priklady` | čísla na skutečných situacích |
| 9 | Jak to probíhá a co to stojí | `postup` | nabídka, 20 000 Kč |
| 10 | Oprav dům po babičce | `babicka` | most pro vaši databázi |
| 11 | Když úvěr nestačí | `dofinancovani` | váš hlavní obchod |
| 12 | Podnikatelé | `podnikatele` | segment G |
| 13 | Jak poznat šmejda | `smejdi` | důvěra |
| 14 | Otázky | `otazky` | SEO + námitky |
| 15 | Závěr a formulář | `konec` | poptávka |
| 16 | Zdroje, příklad, datum | `zdroje` | zákon + důvěra |

---

## 1. Hero

**Štítek (`.pill`):** Nová zelená úsporám 2026 · rodinné domy

**H1:** Opravte dům na úvěr, ze kterého úroky zaplatí stát<span class="dot">.</span>

**Perex:** Už to není dotace. Je to úvěr až 2 000 000 Kč, který vracíte bez úroků: kolik si půjčíte, tolik vrátíte. Spočítejte si splátku a já ověřím, jestli vám ho banka dá. Dřív, než komukoli cokoli zaplatíte.

**Tlačítka:**
- hlavní (`.btn.g`): Spočítat můj dům → `#kalkulacka`
- vedlejší (`.btn.line`): Ověřit, jestli mi banka půjčí → rezervace s tématem NZÚ
  - varianta textu na zkoušku: „Prověřit možnosti financování rekonstrukce" (opatrnější, neslibuje rozhodnutí banky; stejný cíl, žádný nový formulář)

**Pravá dlaždice (`.tile.ink`), živý mini výpočet se dvěma posuvníky:**

> Půjčím si **1 000 000 Kč** na **15 let**
>
> Splátka **5 556 Kč** měsíčně
> Vrátím **1 000 000 Kč**
> Úroky **498 596 Kč** zaplatí stát
>
> <small>Srovnání s úvěrem za 5,79 % ročně. Orientační výpočet.</small>

**Řádek důvěry** (stávající `.proof`): Google 4,8 · Firmy.cz 5,0 · 4. místo v kraji.

**Drobná věta pod tím:** Aktualizováno 2. 12. 2026 podle závazných pokynů programu platných od 24. 6. 2026. [Reprezentativní příklad](#zdroje).

---

## 2. Jak to funguje (`#jak`)

**Kicker:** Za 30 sekund

**H2:** Půjčíte si milion. Vrátíte milion.

Když si půjčujete od banky, platíte dvě věci:

1. **Vracíte to, co jste si půjčili.** Tomu se říká jistina.
2. **Platíte bance za to, že vám půjčila.** Tomu se říká úrok. Je to něco jako nájem, jen ne za byt, ale za peníze.

U milionu na 15 let dělá ten „nájem" při dnešních sazbách zhruba půl milionu korun.

**U úvěru z Nové zelené úsporám tu druhou část platí bance stát.** Vám zůstává jen první: vrátit to, co jste si půjčili.

**Infografika 1: „Kam jdou vaše splátky"** (dva vodorovné pruhy pod sebou, mění se podle mini výpočtu v heru)

```
Běžný úvěr     [██████████ jistina 1 000 000 ][████ úrok 498 596 ]   celkem 1 498 596 Kč · 8 326 Kč měsíčně
Úvěr z NZÚ     [██████████ jistina 1 000 000 ]┊ úrok platí stát ┊    celkem 1 000 000 Kč · 5 556 Kč měsíčně
```

Popisek pod grafem: Rozdíl 2 770 Kč každý měsíc po dobu 15 let.

**Tři věty pod infografikou (tři malé dlaždice):**

- **Není to dotace.** Peníze vracíte všechny. Stát platí jen úroky.
- **Půjčuje banka, ne stát.** Proto si vás banka prověří jako u každého úvěru.
- **Úrok nula platí při dodržení pravidel.** Hlavně: opravu dokončit a pět let dům neprodat.

---

## 3. Kalkulačka (`#kalkulacka`)

**Kicker:** Spočítejte si to

**H2:** Kolik si můžete půjčit a kolik budete splácet?

**Perex:** Zadejte, co chcete na domě udělat. Kalkulačka sečte stropy podle pravidel programu, ukáže splátku a kolik za vás na úrocích zaplatí stát. Bez registrace, počítá se u vás v prohlížeči.

Chování, vzorce a všechny texty uvnitř kalkulačky jsou v souboru `05-kalkulacka.md`.

**Pod výsledkem dvě akce:**
- Poslat výpočet na e-mail (jen e-mail, nic dalšího)
- Ověřit, jestli mi banka půjčí (rezervace, výpočet se přiloží)

---

## 4. Na co jde půjčit (`#na-co`)

**Kicker:** Co program uzná

**H2:** Na co si můžete půjčit bez úroku?

**Perex:** Každé opatření má svůj strop. Stropy se sčítají, nejvýš do 750 000 Kč u dílčí opravy a 2 000 000 Kč u celkové renovace. A nikdy ne víc, než kolik práce skutečně stála.

**Infografika 2: dům s body.** Po kliknutí na bod se ukáže karta se stropem a jednou větou.

| Bod | Karta |
|---|---|
| Fasáda a střecha | **3 500 Kč za m².** Zateplení vnějších stěn a střechy. |
| Strop pod půdou | **2 000 Kč za m².** Nejlevnější zateplení s největším účinkem. |
| Podlaha na terénu | **5 000 Kč za m².** |
| Okna a dveře | **12 000 Kč za m².** Okna, balkonové, vchodové i střešní. |
| Venkovní žaluzie a rolety | **3 000 Kč za m².** Jen spolu s výměnou okna nebo zateplením stěny. |
| Tepelné čerpadlo | **200 000 až 400 000 Kč** podle typu. Vzduch–voda 350 000 Kč. |
| Kotel nebo kamna na dřevo a pelety | **100 000 až 300 000 Kč.** |
| Fotovoltaika s baterií | **25 000 Kč za kWp a 15 000 Kč za kWh baterie, nejvýš 400 000 Kč.** Baterie je povinná. |
| Ohřev vody | **100 000 Kč.** Solární ohřev nebo tepelné čerpadlo na vodu. |
| Větrání s rekuperací | **200 000 Kč.** |
| Dešťová a šedá voda, zelená střecha | **100 000 až 150 000 Kč.** Jen spolu se zateplením nebo zdrojem energie. |

**Pod domem rozbalovací plná tabulka** (`details.tbl`), obsah z `01-fakta-programu.md`, část A6.

**Věta, která lidem ušetří zklamání (`.tile.white`):**

> **Na co si bez úroku nepůjčíte:** plynový kotel, novou koupelnu, kuchyň, elektroinstalaci, podlahy v pokojích, vlastní práci při svépomoci a garážová vrata. Tyhle věci se dají zaplatit [běžným úvěrem](#dofinancovani), který vyřídím zároveň.

---

## 5. Pro koho ano, pro koho ne (`#pro-koho`)

**H2:** Kdy to dává smysl (a kdy ne).

*(dvě dlaždice vedle sebe, stejný vzor jako na `/podnikatelelp/`)*

**Dává smysl, pokud:**

- Dům je napsaný na vás nebo na někoho z rodiny (ne na firmu).
- Byl dokončený před 1. 7. 2013 (pro zateplení) nebo před 1. 1. 2023 (pro čerpadlo, fotovoltaiku, větrání).
- Bydlíte v něm vy, nebo tam bydlí vaši rodiče či děti.
- Máte pravidelný příjem, ze kterého splátku unesete.
- Chcete tam zůstat aspoň pět let po dokončení.
- Práce bude dělat firma na fakturu.

**Nedává smysl, pokud:**

- Chcete dům opravit a hned prodat. Pět let po dokončení ho prodat ani darovat nesmíte.
- Dům vlastní nebo spoluvlastní s.r.o. či jiná firma.
- Jde o novostavbu nebo o byt v paneláku (pro bytové domy je jiný program).
- Chcete si svépomocí dát i tepelné čerpadlo nebo fotovoltaiku. Ty musí montovat firma s oprávněním. Zateplení svépomocí jde, úvěr pak ale pokryje jen materiál.
- Na tutéž věc už jste dotaci jednou dostali (třeba na fotovoltaiku nebo kotel).
- Máte dluhy po splatnosti u finančního úřadu nebo sociálky.
- Splátku byste nezvládli ani s tím, co ušetříte na energiích. To spolu spočítáme a řeknu vám to na rovinu.

**Řádek pod tím:** Nejste si jistí? [Zeptejte se, odpovím do druhého dne.](#konec)

**Zvláštní případy (tři malé karty):**

- **Důchodci a nízký příjem.** Banka úvěr na 15 let osmdesátiletému nedá. Řešení bývá spolužadatel z rodiny, nebo přímá dotace NZÚ Light až 400 000 Kč pro zranitelné domácnosti (dávky, velmi nízký příjem, starobní nebo invalidní důchod s nízkým příjmem a nezateplený dům). Řeknu vám, co z toho je váš případ.
- **Dům po rodičích nebo prarodičích.** Vlastníkem jste vy, bydlí tam někdo z rodiny v přímé linii? U úvěru do 15 let to stačí.
- **Chata nebo chalupa.** Jde, pokud v ní bydlíte, má číslo popisné nebo evidenční a přihlásíte si tam trvalý pobyt.

---

## 6. Tři háčky (`#hacky`)

**Kicker:** Co vám jinde neřeknou

**H2:** Kde je háček? Jsou tři.

*(tři číslované dlaždice, `.tile.ink` pro první)*

**1. Banka vám může říct ne.**
Stát schválí projekt, ale peníze půjčuje banka. Prověří váš příjem a dluhy jako u každého jiného úvěru. Může půjčit míň, nebo vůbec. Proto u mě začínáme bonitou, a ne placením za projekt.

**2. Pět let nesmíte dům prodat ani darovat.**
Počítá se od dokončení opravy. Kdybyste to udělali, zvýhodnění končí a podporu vracíte. Musíte v domě mít i trvalý pobyt.

**3. Strop nepokryje všechno.**
Úvěr se počítá z metrů a kusů. Skutečná cena rekonstrukce bývá vyšší a část věcí program neuzná vůbec. Rozdíl zaplatíte ze svého, nebo ho [dofinancujeme běžným úvěrem](#dofinancovani).

**A ještě drobnosti:** materiál i práce firem musí být na fakturu na vaše jméno, u celkové renovace musí pryč kotel na uhlí a po dokončení může přijet kontrola.

---

## 7. Malá, nebo velká oprava (`#rozsah`)

**H2:** Jedna věc, nebo celý dům?

| | **Dílčí oprava** | **Celková renovace** |
|---|---|---|
| Pro koho | chcete okna, čerpadlo, fotovoltaiku nebo kus zateplení | děláte celý dům najednou |
| Kolik nejvýš | 750 000 Kč | 2 000 000 Kč |
| Na jak dlouho bez úroku | do 10 let (do 500 000 Kč), jinak do 15 let | do 15 let, při nižším příjmu a zástavě domu až 25 let |
| Co musíte splnit | nic navíc, jen technické parametry výrobků | úsporu energie aspoň 30 %, obnovitelný zdroj, žádné uhlí |
| Jaké papíry | renovační pas | energetický průkaz a projekt |
| Jde to opakovat? | ano, do součtu 750 000 Kč | jednou |

**Věta pod tabulkou:** Můžete začít okny a čerpadlem a za tři roky pokračovat fasádou. Renovační pas vám rozdělí opravu na etapy.

---

## 8. Tři modelové domy (`#priklady`)

**H2:** Jak to vychází na třech domech.

**Poznámka nad kartami:** Modelové příklady, ne skuteční klienti. Stropy podle pravidel programu, srovnání s úvěrem za 5,79 % ročně.

**Karta A · Dům po babičce, 1965, celková renovace**

| Opatření | Výpočet | Strop |
|---|---|---|
| Fasáda | 160 m² × 3 500 | 560 000 |
| Strop pod půdou | 80 m² × 2 000 | 160 000 |
| Okna a dveře | 28 m² × 12 000 | 336 000 |
| Podlaha na terénu | 70 m² × 5 000 | 350 000 |
| Tepelné čerpadlo vzduch–voda | | 350 000 |
| Fotovoltaika 5 kWp + baterie 5 kWh | 125 000 + 75 000 | 200 000 |
| **Úvěr bez úroku** | | **1 956 000 Kč** |

- Splátka na 15 let: **10 867 Kč** měsíčně
- Při nižším příjmu a zástavě domu na 25 let: **6 520 Kč** měsíčně
- Stejný úvěr za 5,79 % na 15 let: 16 285 Kč měsíčně
- **Úroky, které zaplatí stát: 975 254 Kč**

**Karta B · Dům z roku 1998, čerpadlo a panely**

| Opatření | Výpočet | Strop |
|---|---|---|
| Tepelné čerpadlo vzduch–voda | | 350 000 |
| Fotovoltaika 8 kWp + baterie 8 kWh | 200 000 + 120 000 | 320 000 |
| **Úvěr bez úroku** | | **670 000 Kč** |

- Splátka na 15 let: **3 722 Kč** měsíčně
- Stejný úvěr za 5,79 %: 5 578 Kč měsíčně
- **Úroky, které zaplatí stát: 334 060 Kč**

**Karta C · Jen nová okna**

| Opatření | Výpočet | Strop |
|---|---|---|
| Okna a balkonové dveře | 25 m² × 12 000 | **300 000 Kč** |

- Splátka na 10 let: **2 500 Kč** měsíčně
- Stejný úvěr za 5,79 %: 3 299 Kč měsíčně
- **Úroky, které zaplatí stát: 95 888 Kč**

**Pod kartami:** Skutečný strop určí podklady od odborníka a nikdy nepřekročí to, co oprava opravdu stála. [Spočítat můj dům](#kalkulacka)

---

## 9. Jak to probíhá a co to stojí (`#postup`)

**Kicker:** Postup

**H2:** Nejdřív zjistíte, jestli vám banka půjčí. Teprve potom platíte.

*(pět kroků, časová osa; krok 1 zvýrazněný zlatě)*

**1. Prověrka zdarma · 20 minut po telefonu**
Projdeme příjmy, splátky a dům. Řeknu vám, jestli úvěr reálně dostanete, kolik a na jak dlouho. Když to nevychází, řeknu to hned a nic neplatíte.

**2. Projekt a žádost · partnerská firma**
Odborník přijede, zpracuje podklady (renovační pas, nebo energetický průkaz a projekt) a podá za vás žádost do systému Státního fondu životního prostředí.
**Záloha 20 000 Kč při podpisu smlouvy o spolupráci.** Platíte ji až potom, co u mě projdete prověrkou u banky, tedy ve chvíli, kdy víte, že úvěr reálně dostanete. Konečná cena podkladů záleží na rozsahu opravy a dozvíte se ji před podpisem.

**3. Rozhodnutí · stát**
Fond žádost zkontroluje a ministr vydá rozhodnutí, ve kterém je váš strop úvěru.

**Kdo úvěr poskytuje** (tabulka pod krokem 4, stav k 2. 12. 2026 podle webu programu a webů spořitelen):

| Poskytovatel | Kolik | Na jak dlouho | Zástava domu | Poznámka |
|---|---|---|---|---|
| Buřinka (Stavební spořitelna České spořitelny) | až 2 000 000 Kč | uvádí kalkulačka na jejím webu | ne | bez vlastních úspor, sjednání i online |
| ČSOB Stavební spořitelna | 150 000 až 2 000 000 Kč | 10 až 15 let | neuvádí | nejprve meziúvěr se spořením, potom úvěr |
| Modrá pyramida (prodává i KB) | 100 000 až 2 000 000 Kč | do 15 let | ne | čerpání naráz i postupně, až 100 % ceny |
| Raiffeisen stavební spořitelna | až 2 000 000 Kč | 10 nebo 15 let | ne | zálohové čerpání; **úvěr zatím „ve fázi příprav"** |

Na stránce stačí jedna věta: „Úvěr poskytují čtyři stavební spořitelny. Vyberu tu, kde vám to vyjde nejlépe." Tabulka je pro vás a pro podstránku s podmínkami; loga spořitelen nepoužívat.

**4. Úvěr · já a banka**
S rozhodnutím vyřídím úvěr v bance. Na podpis smlouvy je 12 měsíců. Pokud úvěr nepokryje všechno, vyřídím zároveň dofinancování.

**5. Oprava · dodavatelé**
Na dokončení a doložení jsou 3 roky od rozhodnutí. Pak pět let bydlíte, splácíte a dům neprodáváte.

**Blok „Tři různá ano" (tři dlaždice vedle sebe, nad tabulkou):**

Aby úvěr bez úroku dopadl, potřebujete tři souhlasy od tří různých míst. Jedno ano nenahrazuje druhé.

| | Kdo rozhoduje | O čem | Co k tomu potřebuje |
|---|---|---|---|
| **1. Program** | Státní fond životního prostředí | jestli dům a opatření splňují pravidla a jaký je strop úvěru | žádost s podklady |
| **2. Podklady** | energetický specialista, projektant | co přesně se bude dělat a jestli to vyhoví technicky | renovační pas (jednotlivé věci), nebo energetický průkaz a projekt (celý dům) |
| **3. Banka** | banka nebo stavební spořitelna | jestli vám půjčí a kolik | příjmy, splátky, registry |

Věta pod tím: **Ano od fondu neznamená ano od banky.** Proto začínáme bodem 3, i když formálně přichází na řadu poslední.

**Dlaždice „Kdo za co odpovídá" (`.tile.white`):**

| | Kdo | Platíte |
|---|---|---|
| Bonita a úvěr | Marek Marek | nic, odměnu mi platí banka |
| Projekt, podklady, žádost | partnerská projekční firma | záloha 20 000 Kč až po prověrce, zbytek podle rozsahu |
| Stavba a montáž | firmy, které si vyberete | podle rozpočtu, z úvěru |

**Věta pod tím:** Žádost si můžete podat i sami, není to tajná věda. Potřebujete k ní ale energetického specialistu a projektanta, ty si budete muset najít a zaplatit tak jako tak.

**Blok k naléhavosti (`.tile.gold`, jedna věta velkým písmem + dvě malé):**

> **Program nemá pevné datum konce. Běží, dokud jsou v něm peníze, a pak skončí.**
>
> Žádosti se vyřizují v pořadí, v jakém přišly. Kdo podá dřív, je na řadě dřív. Práce zaplacené nejvýš 12 měsíců před podáním žádosti se dají uplatnit zpětně, takže odkládání vás může stát peníze.

---

## 10. Oprav dům po babičce (`#babicka`)

**H2:** Čekali jste na Oprav dům po babičce?

Program byl ukončen 10. listopadu 2025. Dotaci až milion korun už nedostanete. Místo ní je úvěr až dva miliony, ze kterého úroky platí stát.

| | Oprav dům po babičce (2023–2025) | Nová zelená úsporám (od 2026) |
|---|---|---|
| Co jste dostali | dotaci, kterou jste nevraceli | úvěr bez úroku, který vracíte celý |
| Kolik | až 1 000 000 Kč na zateplení + bonusy (na děti, za kombinaci opatření) | až 2 000 000 Kč |
| Peníze předem | ano, dotace šla čerpat zálohově | ano, úvěr jde čerpat postupně nebo zálohově (podle spořitelny) |
| Rozsah | jen celková renovace | celková renovace i jednotlivé věci |
| Rozhoduje | fond | fond a banka (bonita) |
| Další nemovitost | domácnost směla mít nejvýš jednu další k bydlení | bez omezení u úvěrů do 15 let |
| Jak dlouho nesmíte prodat | 5 let | 5 let |
| Stav | ukončeno | běží |

**Co to znamená v korunách:** na dům z příkladu A byste dřív dostali až milion a zbytek si půjčili za běžný úrok. Dnes si půjčíte 1 956 000 Kč, vrátíte 1 956 000 Kč a stát za vás na úrocích zaplatí 975 254 Kč. Je to méně výhodné než dotace, ale pořád skoro milion, který nezaplatíte.

**Tlačítko:** [Podrobné srovnání a co dělat teď](/oprav-dum-po-babicce/)

*(Obsah samostatné stránky `/oprav-dum-po-babicce/` je na konci tohoto souboru.)*

---

## 11. Když úvěr nestačí (`#dofinancovani`)

**H2:** Rekonstrukce stojí víc, než kolik pokryje úvěr bez úroku. Co s rozdílem?

Stává se to skoro vždycky. Strop se počítá z metrů a koupelnu, elektriku ani novou kuchyň program neuzná. Jsou tři cesty a u každé spočítám splátku:

- **Úvěr ze stavebního spoření.** Bez zástavy, na menší částky, rychle.
- **Hypotéka.** Nejnižší sazba, se zástavou domu. Vyplatí se u větších částek nebo když zároveň dům kupujete.
- **Vlastní úspory.** Někdy je lepší je nechat a půjčit si. Někdy naopak. Záleží na číslech.

**Kupujete starší dům?** Hypotéka na koupi a úvěr bez úroku na opravu jdou vedle sebe. Zástava kvůli hypotéce v programu nevadí. Jen se musí spočítat, jestli unesete obě splátky dohromady.

**Tlačítko:** [Spočítat běžný úvěr na zbytek](/hypotecnikalkulacka/#splatka)

---

## 12. Podnikatelé (`#podnikatele`)

**H2:** Podnikáte? Úvěr dostanete, jen se příjem dokládá jinak.

Živnostníkům a majitelům firem banky počítají příjem z daňového přiznání, a to bývá nižší, než kolik skutečně vyděláte. Každá banka to přitom počítá jinak. Vím, která vám uzná nejvíc, protože to řeším u hypoték každý týden.

Tři věci, které se podnikatelů týkají:

- Dům musí být napsaný na vás osobně. **Dům ve vlastnictví nebo spoluvlastnictví s.r.o. neprojde.**
- Kancelář, dílna nebo pronájem v domě nevadí, pokud zabírá nejvýš pětinu plochy.
- Jste-li plátce DPH a uplatňujete odpočet, DPH se do uznatelných výdajů nepočítá.

**Pro firmy:** chcete, abych o úvěru bez úroku udělal krátký seminář pro vaše zaměstnance? [Napište mi.](#konec)

---

## 13. Jak poznat šmejda (`#smejdi`)

**H2:** Pět vět, po kterých zavěste.

Kolem dotací se roky točí firmy, které berou zálohy a mizí. Několik velkých dodavatelů fotovoltaiky zkrachovalo a lidé přišli o zaplacené peníze. Takhle to poznáte:

1. **„Máte to schválené."** Nemáte. Schvaluje fond a banka, nikdo jiný.
2. **„Je to dotace, nic nevracíte."** Už ne. Je to úvěr.
3. **„Zaplaťte hned, zítra už to nebude."** Program běží dál. Kdo spěchá, má důvod.
4. **„Volám z Nové zelené úsporám."** Fond lidem sám nevolá a nic neprodává.
5. **„Zálohu na celou zakázku pošlete předem."** Plaťte po částech podle toho, co je hotové. Poctivá firma s tím problém nemá.

**Jak si ověřit mě:** jsem zapsaný v registru České národní banky jako vázaný zástupce. [Otevřít registr ČNB](https://jerrs.cnb.cz/apljerrsdad/JERRS.WEB07.INTRO_PAGE?p_lang=cz). Recenze najdete na Googlu a Firmy.cz, kancelář v Roudnici nad Labem.

---

## 14. Otázky (`#otazky`)

**H2:** Na co se lidé ptají nejčastěji.

*(stávající `.faq` s `<details>`; stejné texty jdou do `FAQPage` schématu)*

**Musím vrátit všechno, co si půjčím?**
Ano. Vrátíte přesně tolik, kolik jste si půjčili. Úroky za vás platí bance stát.

**Je to dotace?**
Ne. Je to úvěr od banky. Podpora státu spočívá v tom, že za vás platí úroky. Přímé dotace (až 400 000 Kč) zůstaly jen pro zranitelné domácnosti v programu NZÚ Light.

**Co je úrok?**
Cena za půjčení peněz. Banka vám půjčí milion a chce zpátky milion plus něco navíc za to, že vám ho půjčila. To „něco navíc" je úrok. U milionu na 15 let jde zhruba o půl milionu korun.

**Co je RPSN?**
Číslo v procentech, které říká, kolik vás úvěr stojí za rok celkem, včetně poplatků. U tohoto úvěru je RPSN nula, dokud dodržíte podmínky programu.

**Kolik si můžu půjčit?**
Od 100 000 Kč do 2 000 000 Kč na jeden dům. Na jednotlivé věci (okna, čerpadlo, fotovoltaika) nejvýš 750 000 Kč, na celkovou renovaci 2 000 000 Kč. Přesný strop vychází z metrů a opatření a [spočítá ho kalkulačka](#kalkulacka).

**Na jak dlouho?**
Do 500 000 Kč nejdéle na 10 let, nad 500 000 Kč nejdéle na 15 let. Na 25 let jen u celkové renovace, se zástavou domu a pokud má domácnost nižší příjem. Spořitelny zatím na svých stránkách uvádějí nejdéle 15 let, 25letou variantu proto ověřím u konkrétní spořitelny. `⚠︎ ověřit dostupnost 25 let`

**Musím dát dům do zástavy?**
U úvěru do 15 let ne. Buřinka, Raiffeisen stavební spořitelna i Modrá pyramida uvádějí úvěr bez zástavy nemovitosti. Počítejte s tím, že k úvěru patří smlouva o stavebním spoření. U úvěru na 25 let je zástava domu podmínkou programu.

**Kdo úvěr poskytuje?**
Čtyři stavební spořitelny uvedené na webu programu: Buřinka (Česká spořitelna), ČSOB Stavební spořitelna, Modrá pyramida (skupina KB) a Raiffeisen stavební spořitelna. Vyřizuji úvěr u té, kde vám to vyjde nejlépe.

**Musím mít něco našetřeno?**
Ne. Spořitelny uvádějí, že úvěrem jde pokrýt až celou cenu podporovaných opatření a vlastní úspory nejsou podmínkou. Co program neuzná, platíte ze svého nebo z běžného úvěru.

**Mám hypotéku. Vadí to?**
Ne. Zástava kvůli hypotéce je v pravidlech výslovně povolená. Banka jen spočítá, jestli unesete obě splátky.

**Co když mi banka úvěr neschválí?**
Pak úvěr bez úroku nedostanete, i kdyby stát projekt schválil. Proto bonitu u banky ověřuji jako první krok, zdarma. Zálohu za projekt platíte až potom, co prověrkou projdete.

**Můžu dům prodat?**
Pět let po dokončení opravy ne. Kdybyste ho prodali nebo darovali, zvýhodnění končí a podporu vracíte. Po pěti letech prodat můžete, úvěr ale dál nepoběží bez úroku a poměrnou část podpory vracíte.

**Dům je napsaný na rodiče. Můžu žádat já?**
Žádá vlastník, tedy rodiče. Vy v domě bydlet můžete. Kdo bude úvěr splácet a kdo bude spolužadatel, vyřešíme s bankou.

**Zdědil jsem dům a ještě v něm nebydlím.**
Trvalý pobyt musíte mít až od chvíle, kdy doložíte dokončení opravy. Do té doby bydlet jinde můžete.

**Můžu si práce udělat sám?**
Zateplení ano, fond to výslovně připouští. Úvěr pak ale pokryje jen materiál na fakturu, vaši vlastní práci ne. Tepelné čerpadlo, fotovoltaiku a kotel musí montovat firma s oprávněním.

**Už jsem začal. Jde to zpětně?**
Ano, uznají se práce provedené a zaplacené nejvýš 12 měsíců před podáním žádosti. Čím dřív žádost podáte, tím víc se uzná.

**Koupím si za to plynový kotel?**
Ne. Podporuje se tepelné čerpadlo, kotel a kamna na dřevo nebo pelety a napojení na teplárnu.

**Zaručuje schválení od fondu i úvěr?**
Ne. Fond schválí projekt a určí nejvyšší možnou částku. O úvěru rozhoduje banka podle vašich příjmů a může půjčit méně nebo vůbec.

**Stačí na okna renovační pas?**
Ano. U jednotlivých věcí (okna, čerpadlo, fotovoltaika) stačí renovační pas od odborníka, který se přijede na dům podívat. Energetický průkaz a projekt jsou potřeba až u celkové renovace.

**Proč na samotnou fotovoltaiku nedostanu 750 tisíc?**
750 000 Kč je strop pro součet všech jednotlivých opatření na domě. Fotovoltaika má vlastní strop 400 000 Kč (25 000 Kč za kWp a 15 000 Kč za kWh baterie) a úvěr nikdy nepřekročí to, co skutečně stála.

**Fotovoltaika bez baterie?**
Ne. Baterie je povinná a musí mít kapacitu v kWh aspoň takovou, jaký je výkon panelů v kWp.

**Kolik stojí vyřízení?**
Prověrka u mě je zdarma. Projekt, podklady a podání žádosti dělá partnerská projekční firma. Při podpisu smlouvy s ní platíte zálohu 20 000 Kč, a to až po prověrce. Úvěr vyřizuji bez poplatku, platí mě spořitelna.

**Jak dlouho to trvá?**
Podklady od odborníka trvají týdny, podle rozsahu opravy. Pak rozhoduje fond. Od rozhodnutí máte 12 měsíců na podpis úvěru a 3 roky na dokončení opravy.

**Do kdy to platí?**
Pevné datum konce program nemá. Běží, dokud jsou v něm peníze, a žádosti se vyřizují v pořadí, v jakém přišly. Čím dřív žádost podáte, tím jistější to máte. Opravy pak musí být dokončené a doložené nejpozději 31. 12. 2031.

**Působíte jen v Roudnici?**
Ne. Prověrku i úvěr vyřizuji online a po telefonu po celé republice.

---

## 15. Závěr a formulář (`#konec`)

*(stávající `.sec.end`, inkoustová dlaždice)*

**H2:** Zjistěte, jestli vám banka půjčí. Zabere to 20 minut.

**Perex:** Zavolám vám, projdeme příjmy a dům a řeknu rovnou ano, ne, nebo za jakých podmínek. Je to zdarma a k ničemu vás to nezavazuje. Program běží jen do vyčerpání peněz, proto se vyplatí začít teď.

**Tlačítko 1 (`.btn.g`):** Vybrat 20 minut v kalendáři → Aidvisora, téma NZÚ
**Tlačítko 2:** Chci krátkou odpověď → stávající dialog `#kontakt-okno` s předvyplněným předmětem „Nová zelená úsporám: úvěr bez úroku"

**Pod tím:** Rezervace se otevře v Aidvisoře. Nebo volejte +420 778 511 166.

**Formulář v dialogu (pole navíc proti dnešku, všechna nepovinná kromě kontaktu):**

- Jméno
- Telefon nebo e-mail (jedno z toho povinné)
- Co chcete udělat: celý dům / okna a dveře / zateplení / topení / fotovoltaika / ještě nevím
- Na koho je dům napsaný: na mě / na rodinu / na firmu / teprve kupuji
- ☑ Přiložit můj výpočet z kalkulačky (stávající `pripojit`)
- Souhlas se zpracováním (stávající text) a zvlášť nepovinný souhlas se zasíláním novinek

---

## 16. Zdroje, příklad, datum (`#zdroje`)

**H3:** Zdroje a datum

Pravidla programu: Závazné pokyny pro žadatele a příjemce podpory, Nová zelená úsporám, rodinné domy, verze 1.1, platné od 24. 6. 2026 (Státní fond životního prostředí ČR). Aktuální znění najdete na [novazelenausporam.cz](https://novazelenausporam.cz). Stránka aktualizována 2. 12. 2026.

Srovnávací sazba běžného úvěru se bere z denně aktualizovaného přehledu sazeb na tomto webu.

**Reprezentativní příklad** (převzatý od poskytovatele, stav k 2. 12. 2026). `⚠︎ compliance: na stránce musí být příklad té spořitelny, jejíž úvěr propagujete; příklady se mění, hlídat datum platnosti`

> **Modrá pyramida stavební spořitelna (skupina KB), platný od 1. 11. 2026.** Výše úvěru na bydlení s požadovaným zřízením zástavního práva k pohledávce na výplatu vkladu ze stavebního spoření je 1 000 000 Kč. Splatnost úvěru je 15 let, pevná roční úroková sazba 0 %, RPSN 0 %. Měsíční splátky 5 556 Kč. Splátky ve fázi překlenovacího úvěru nevedou k okamžitému umořování jistiny. Celková částka splatná spotřebitelem je 1 000 000 Kč, doba trvání smlouvy 180 měsíců. Pro získání úvěru je nezbytné uzavření smlouvy o stavebním spoření. Nebudou-li po celou dobu splněny podmínky programu Nová zelená úsporám nebo bude podpora snížena či ukončena, může být úroková sazba navýšena až na 5,99 % ročně.
>
> **ČSOB Stavební spořitelna.** Při průměrném meziúvěru 2 000 000 Kč a roční pevné sazbě 0 % splácíte 0 Kč úroků a dospořujete 11 200 Kč měsíčně po dobu 24 měsíců. Poté je meziúvěr splacen uspořenou částkou a úvěrem v průměrné výši 1 724 600 Kč, který splácíte 156 splátkami po 11 200 Kč při sazbě 0 %. Celkem zaplatíte 2 000 000 Kč, RPSN 0 %. Standardní sazba je 6,0 %; při úplné ztrátě nároku na kompenzaci zaplatíte celkem 2 992 490 Kč, RPSN 6,17 %.
>
> Na poskytnutí úvěru není právní nárok, poskytovatel posuzuje úvěruschopnost žadatele.

Výpočty na stránce jsou orientační a nejsou nabídkou úvěru. Tato stránka není oficiálním webem programu Nová zelená úsporám.

*(pod tím stávající registrační věta z patičky)*

**Seznam změn:** 2. 12. 2026 stránka spuštěna.

---

# Samostatná stránka `/oprav-dum-po-babicce/`

Cíl: zachytit lidi, kteří pořád hledají starý název, a vaše telefonní kontakty. Kratší než pilíř, vede do kalkulačky.

**Štítek:** Stav k 2. 12. 2026

**H1:** Oprav dům po babičce skončil. Tady je, co platí dnes<span class="dot">.</span>

**Perex:** Dotaci až milion korun předem už stát nedává. Od léta 2026 místo ní platí úroky z úvěru na opravu domu, až do dvou milionů. Tady je srovnání, čísla a co má udělat ten, kdo o dotaci stál.

**Tlačítka:** Spočítat, kolik by to bylo dnes → `/nova-zelena-usporam/#kalkulacka` · Zavolat +420 778 511 166

### Co se stalo
Program běžel od září 2023 jako součást Nové zelené úsporám a byl ukončen 10. listopadu 2025. Od 25. června 2026 se přijímají žádosti podle nových pravidel: pro většinu domácností už ne dotace, ale úvěr, u kterého stát hradí úroky.

### Tehdy a dnes
*(tabulka ze sekce 10 pilíře, plus řádky)*

| | Oprav dům po babičce | Dnes |
|---|---|---|
| Kdo mohl žádat | vlastník domu, domácnost směla mít nejvýš jednu další nemovitost k bydlení | vlastník domu, i když má další nemovitosti (omezení je jen u 25leté varianty) |
| Musel jsem řešit banku | jen kvůli zbytku | ano, úvěr je celá podpora |
| Bonusy | 50 000 Kč na dítě, bonus za kombinaci opatření, za region | žádné, podpora je v úrocích |

### Co když jsem o dotaci žádal, nebo se chystal
- **Žádost jste stihli podat:** řiďte se rozhodnutím, které máte, a stavem v systému fondu. To za vás nikdo zvenku nezmění.
- **Nestihli jste:** žádá se znovu, podle nových pravidel. Podklady od specialisty (energetický průkaz, projekt) se dají z velké části použít, když nejsou staré.
- **Zaplatili jste někomu za „vyřízení" a nic se nestalo:** chtějte smlouvu, soupis odvedené práce a vrácení peněz za to, co neproběhlo. Když se nedomluvíte, obraťte se na Českou obchodní inspekci nebo na dTest.

### Vyplatí se to i bez dotace?
*(příklad A z pilíře: úvěr 1 956 000 Kč, splátka 10 867 Kč, stát zaplatí na úrocích 975 254 Kč)*

Poctivě: dotace byla výhodnější. Úvěr bez úroku je ale pořád nejlevnější způsob, jak opravu zaplatit. A proti dřívějšku jde použít i na jednotlivé věci, ne jen na celý dům.

### Opravit, nebo prodat?
Tři otázky, podle kterých se to dá rozhodnout:
1. Chcete v domě bydlet aspoň pět let?
2. Unesete splátku, i kdyby úspora na energiích byla poloviční proti odhadu?
3. Je dům staticky v pořádku? (Zateplovat dům s mokrým zdivem a špatnou střechou nedává smysl.)

Třikrát ano: spočítejte si splátku. Jinak je na místě mluvit o prodeji. I s tím [umím pomoct](/reality/).

**Závěr:** stejný blok jako sekce 15 pilíře.

**Schéma:** `WebPage` + `FAQPage` (5 otázek: Funguje ještě Oprav dům po babičce? · Co ho nahradilo? · Dostanu ještě dotaci? · Kolik si můžu půjčit? · Co když jsem žádost podal?) + `BreadcrumbList`.
