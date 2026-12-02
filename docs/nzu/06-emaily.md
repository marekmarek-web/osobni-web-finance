# 06 · E-maily

Pět sad. Všechny jsou psané jako **obyčejný textový e-mail od člověka**, bez šablony, obrázků a tlačítek. U osobního poradce to mívá vyšší doručitelnost i odezvu než grafický newsletter a jde na ně jednoduše odpovědět.

| Sada | Komu | Kdy | Počet |
|---|---|---|---|
| **A** | kontakty, které se zajímaly o Oprav dům po babičce | reaktivace | 4 |
| **B** | „pošlete mi to do e-mailu" po telefonátu | ručně po hovoru | 3 |
| **C** | lidé, kteří si z kalkulačky nechali poslat výpočet | automaticky | 4 |
| **D** | firmy a partneři | ručně | 3 |
| **E** | po prověrce bonity | ručně | 2 |

## Pravidla pro všechny

- Jedna myšlenka, jedna výzva k akci, do 150 slov. Výjimka je B1 (informační).
- Předmět bez vykřičníků a velkých písmen. Číslo nebo otázka.
- `{{jmeno}}` = oslovení v 5. pádu („pane Nováku", „paní Dvořáková"). Když ho neznáte, „Dobrý den,".
- `{{odkaz}}` = `https://www.marek-marek.cz/nova-zelena-usporam/?utm_source=email&utm_medium=email&utm_campaign=…` (kampaň podle sady: `nzu-a1`, `nzu-b1`…).
- `{{kalendar}}` = odkaz na rezervaci v Aidvisoře s tématem NZÚ.
- Odpovědi chodí vám, ne na no-reply.

**Patička každého e-mailu:**

```
Marek Marek
+420 778 511 166 · kontakt@marek-marek.cz · www.marek-marek.cz
Kancelář: Jana z Dražic 99, Roudnice nad Labem

Vázaný zástupce samostatného zprostředkovatele BEplan finanční plánování s.r.o.,
IČO 05779944, podle zákona č. 257/2016 Sb., o spotřebitelském úvěru.
Úvěr poskytuje banka nebo stavební spořitelna, na jeho poskytnutí není právní nárok.

Píšu vám, protože {{duvod}}. Nechcete další zprávy? Odpovězte „nepsat" nebo klikněte: {{odhlasit}}
```

`{{duvod}}` u sady A: „jste se dříve zajímal(a) o dotaci na opravu domu"; u B: „jsme spolu mluvili po telefonu"; u C: „jste si nechal(a) poslat výpočet z kalkulačky".

**Před rozesláním sady A si ověřte právní základ.** Obchodní sdělení e-mailem smíte posílat tomu, kdo dal souhlas, nebo vlastnímu zákazníkovi k podobné službě (zákon 480/2004 Sb., § 7). U kontaktů, které se jen jednou ptaly a souhlas nedaly, je bezpečnější **nejdřív zavolat** a e-mail poslat až na požádání (sada B). Nechte si to potvrdit u compliance BEplanu.

**Reprezentativní příklad:** e-maily s konkrétní splátkou jsou reklama na úvěr. Do patičky sad A, B a C proto přidejte řádek „Reprezentativní příklad: {{odkaz}}#zdroje", nebo příklad vložte celý (znění v souboru 04, sekce 16).

---

## Sada A · Reaktivace zájemců o Oprav dům po babičce

Rytmus: den 0, 3, 7, 14. Kdo odpoví nebo si rezervuje termín, ze sady vypadává.

### A1 · den 0

**Předmět:** Oprav dům po babičce skončil. Co platí místo něj
**Varianta:** Ta dotace na dům už není. Je něco jiného
**Náhled:** Stát už nedává milion předem. Platí za vás úroky.

```
Dobrý den, {{jmeno}},

dřív jste se zajímal(a) o dotaci Oprav dům po babičce. Ten program loni
v listopadu přestal přijímat žádosti.

Od léta místo něj funguje tohle: půjčíte si na opravu domu až 2 miliony
a úroky za vás zaplatí stát. Vracíte jen to, co jste si půjčili.

Na příkladu: milion na 15 let je 5 556 Kč měsíčně. U běžného úvěru byste
platili přes 8 300 Kč a bance navíc dali skoro půl milionu.

Udělal jsem kalkulačku, kde si naklikáte svůj dům a hned vidíte splátku:
{{odkaz}}

Řešíte ten dům ještě? Stačí odpovědět „ano" a zavolám vám.

Marek Marek
```

### A2 · den 3

**Předmět:** Kde je u úvěru bez úroku háček
**Varianta:** Tři věci, které vám o tom úvěru nikdo neřekne
**Náhled:** Jsou tři a je lepší je vědět předem.

```
Dobrý den, {{jmeno}},

„bez úroku" zní podezřele, tak rovnou tři háčky:

1. Půjčuje banka, ne stát. Prověří vaše příjmy a může říct ne.
2. Pět let po dokončení opravy nesmíte dům prodat ani darovat.
3. Úvěr nepokryje všechno. Koupelnu, elektriku ani plynový kotel
   program neuzná.

Ten první je nejdůležitější. Proto u mě začínáme tím, že zdarma ověřím,
jestli vám banka půjčí a kolik. Teprve potom se platí za projekt.

Dvacet minut po telefonu: {{kalendar}}

Marek Marek
```

### A3 · den 7

**Předmět:** Dům po babičce: 10 867 Kč měsíčně
**Varianta:** Jak vychází oprava celého domu bez úroku
**Náhled:** Modelový dům z roku 1965, všechno na jednom řádku.

```
Dobrý den, {{jmeno}},

spočítal jsem modelový dům z roku 1965:

fasáda, strop, okna, podlaha, tepelné čerpadlo a fotovoltaika.
Úvěr bez úroku: 1 956 000 Kč
Splátka na 15 let: 10 867 Kč měsíčně
Úroky, které zaplatí stát: 975 254 Kč

Při nižším příjmu jde úvěr natáhnout na 25 let, pak je to 6 520 Kč.

Váš dům bude jiný. Tady si ho naklikáte za dvě minuty:
{{odkaz}}#kalkulacka

Když mi výsledek pošlete, řeknu vám, jestli to banka vezme.

Marek Marek

Modelový příklad, srovnání s úvěrem za 5,79 % ročně.
```

### A4 · den 14 (poslední)

**Předmět:** Mám si vás vyškrtnout?
**Varianta:** Poslední zpráva k opravě domu
**Náhled:** Jedna otázka a dám pokoj.

```
Dobrý den, {{jmeno}},

psal jsem vám kvůli úvěru bez úroku na opravu domu. Neozval(a) jste se,
takže buď to neřešíte, nebo na to nebyl čas.

Jedna otázka, odpovězte jedním písmenem:

A – dům řeším, zavolejte mi
B – teď ne, připomeňte se na jaře
C – neřeším, nepište

Podle toho se zařídím. Kalkulačka zůstává tady: {{odkaz}}

Marek Marek
```

---

## Sada B · „Pošlete mi to do e-mailu"

### B1 · hned po hovoru (informační, delší)

**Předmět:** Úvěr bez úroku na opravu domu: jak to funguje
**Varianta:** Jak jsme spolu mluvili: oprava domu bez úroků
**Náhled:** Shrnutí na jednu obrazovku a kalkulačka.

```
Dobrý den, {{jmeno}},

jak jsme se domluvili, posílám shrnutí.

CO TO JE
Úvěr od banky na opravu rodinného domu. Úroky za vás platí stát
(program Nová zelená úsporám). Vy vracíte jen to, co jste si půjčili.
Není to dotace, peníze se vracejí.

KOLIK
100 000 až 2 000 000 Kč na dům.
Na jednotlivé věci (okna, čerpadlo, fotovoltaika) nejvýš 750 000 Kč.

NA CO
Zateplení 3 500 Kč za m², okna a dveře 12 000 Kč za m²,
tepelné čerpadlo 200 až 400 tisíc, fotovoltaika s baterií do 400 tisíc,
větrání s rekuperací 200 tisíc.

KOLIK BUDETE PLATIT
300 000 Kč na 10 let     2 500 Kč měsíčně
750 000 Kč na 15 let     4 167 Kč měsíčně
1 000 000 Kč na 15 let   5 556 Kč měsíčně
2 000 000 Kč na 15 let  11 111 Kč měsíčně

PRO KOHO
Dům je napsaný na vás nebo na rodinu (ne na firmu), byl postavený
před rokem 2013 a bydlíte v něm vy nebo vaši rodiče či děti.

NA CO SI DÁT POZOR
Banka si vás prověří jako u každého úvěru. Pět let po dokončení
nesmíte dům prodat. Práce musí být na fakturu, svépomoc se nepočítá.

JAK TO PROBÍHÁ
1. Zdarma ověřím, jestli vám banka půjčí a kolik.
2. Partnerská firma připraví projekt a podá žádost
   (záloha 20 000 Kč při podpisu smlouvy). {{DOPLNIT CO JE V CENĚ}}
3. Stát žádost schválí, já vyřídím úvěr.
4. Opravujete. Na dokončení jsou 3 roky.

Svůj dům si spočítáte tady: {{odkaz}}

Ozvu se vám {{den}}, jestli vám to dává smysl. Kdybyste chtěl(a) dřív:
+420 778 511 166 nebo {{kalendar}}

Marek Marek
```

### B2 · za 3 dny

**Předmět:** Stihl(a) jste se na to podívat?
**Náhled:** Stačí mi tři údaje a řeknu vám splátku.

```
Dobrý den, {{jmeno}},

před třemi dny jsem vám posílal shrnutí k úvěru bez úroku.

Jestli nechcete nic klikat, napište mi tři věci a spočítám to za vás:

1. Co chcete na domě udělat (okna, zateplení, topení, všechno)?
2. Jak je dům zhruba velký a kdy byl postavený?
3. Je napsaný na vás?

Pošlu vám zpátky splátku a kolik by za vás zaplatil stát.

Marek Marek
```

### B3 · za 8 dní

**Předmět:** Nechám to na vás
**Náhled:** Poslední zpráva, pak už se neozvu.

```
Dobrý den, {{jmeno}},

nechci vás honit, tak tohle je ode mě poslední zpráva.

Kdybyste se k opravě domu vrátil(a), dvě věci je dobré vědět:
žádosti se vyřizují v pořadí, v jakém přišly, dokud jsou v programu
peníze. A práce zaplacené nejvýš rok před podáním žádosti se dají
uplatnit zpětně.

Kalkulačka: {{odkaz}}
Telefon: +420 778 511 166

Ať se rozhodnete jakkoli, držím palce s domem.

Marek Marek
```

---

## Sada C · Po kalkulačce

Spouští se odesláním formuláře „Poslat výpočet na e-mail". C1 hned, C2 den 2, C3 den 5, C4 den 10. Proměnné `{{uver}}`, `{{doba}}`, `{{splatka}}`, `{{uroky}}`, `{{opatreni}}`, `{{dofinancovani}}` jdou z kalkulačky.

### C1 · ihned

**Předmět:** Váš výpočet: {{splatka}} Kč měsíčně
**Náhled:** Úvěr {{uver}} Kč bez úroku, stát zaplatí {{uroky}} Kč.

```
Dobrý den,

tady je váš výpočet z kalkulačky:

Co chcete udělat:   {{opatreni}}
Úvěr bez úroku:     {{uver}} Kč
Doba:               {{doba}} let
Splátka:            {{splatka}} Kč měsíčně
Vrátíte:            {{uver}} Kč
Úroky zaplatí stát: {{uroky}} Kč

{{#dofinancovani}}Rekonstrukce stojí o {{dofinancovani}} Kč víc, než pokryje úvěr bez
úroku. I na ten zbytek umím najít úvěr.{{/dofinancovani}}

Je to orientační. Přesný strop určí odborník podle skutečných rozměrů
a úvěr schvaluje banka podle vašich příjmů.

Chcete vědět, jestli vám ho banka dá? Odpovězte na tento e-mail,
nebo si vyberte 20 minut: {{kalendar}}

Marek Marek
```

### C2 · den 2

**Předmět:** Tři důvody, proč lidem tenhle úvěr neschválí
**Náhled:** A co se s každým dá dělat.

```
Dobrý den,

stát vám projekt schválit může, a banka přesto říct ne. Nejčastěji
kvůli jedné z těchhle věcí:

1. Splátky dohromady jsou moc vysoké proti příjmu.
   Pomáhá delší doba splácení nebo spolužadatel.

2. Příjem se špatně dokládá (živnost, s.r.o., práce v cizině).
   Každá banka to počítá jinak. Vím, která vám uzná nejvíc.

3. Záznam v registru, třeba zapomenutá splátka u operátora.
   Dá se zjistit předem a často i vyřešit.

Všechno tohle umím ověřit dřív, než zaplatíte za projekt.
Zabere to 20 minut: {{kalendar}}

Marek Marek
```

### C3 · den 5

**Předmět:** Kolik stojí vyřízení a kdo co dělá
**Náhled:** Tři role, jedna cena, žádné překvapení.

```
Dobrý den,

lidé se mě ptají, co to celé stojí. Takhle:

Ověření, jestli vám banka půjčí:   zdarma, dělám já
Projekt, podklady a žádost:        záloha 20 000 Kč, partnerská firma
                                   {{DOPLNIT CO JE V CENĚ}}
Vyřízení úvěru:                    zdarma, platí mě banka
Stavba a montáž:                   podle rozpočtu, z úvěru

Pořadí je důležité. Nejdřív víte, že úvěr dostanete, teprve potom
něco platíte.

Váš výpočet si můžete kdykoli upravit: {{odkaz}}#kalkulacka

Marek Marek
```

### C4 · den 10

**Předmět:** Zůstal vám výpočet ležet?
**Náhled:** Jedna otázka, ať vím, jestli se mám ozvat.

```
Dobrý den,

před deseti dny jste si počítal(a) úvěr bez úroku: {{uver}} Kč,
splátka {{splatka}} Kč.

Co vás brzdí? Stačí jedno slovo v odpovědi:

SPLÁTKA – je moc vysoká
BANKA   – nevím, jestli mi půjčí
DŮM     – nevím, jestli splňuje podmínky
ČAS     – řeším to později

Podle toho vám napíšu jen to, co se vás týká. Když neodpovíte,
už se neozvu.

Marek Marek
```

---

## Sada D · Firmy a partneři

Posílat ručně, po jednom, na veřejně uvedený firemní kontakt. Nejdřív zavolat, e-mail až jako potvrzení hovoru, je to bezpečnější i účinnější.

### D1 · Zaměstnavatel (jednatel, HR)

**Předmět:** Hodina pro vaše lidi: jak opravit dům bez úroků
**Varianta:** Benefit, který firmu nic nestojí

```
Dobrý den, {{jmeno}},

jsem finanční poradce z Roudnice nad Labem. Píšu kvůli věci, která se
týká vašich zaměstnanců.

Stát od léta platí úroky z úvěrů na opravu rodinných domů, až do dvou
milionů. Většina lidí o tom neví, nebo si myslí, že je to pořád dotace.

Nabízím pro firmy hodinové setkání (u vás nebo online):
co to je, kdo na to dosáhne, kolik se splácí a na co si dát pozor.
Bez prodeje, s kalkulačkou, kde si každý spočítá svůj dům.

Firmu to nestojí nic kromě místnosti a pozvánky.

Hodil by se vám termín v {{mesic}}? Stačí odpovědět, zavolám.

Marek Marek
+420 778 511 166

P. S. Bydlíte sám v rodinném domě postaveném před rokem 2013?
Týká se to i vás: {{odkaz}}
```

### D2 · Připomenutí po 5 dnech

**Předmět:** Re: Hodina pro vaše lidi

```
Dobrý den, {{jmeno}},

jen krátce k minulé zprávě. Kdyby se setkání nehodilo, pošlu jednu
stranu A4 s odkazem na kalkulačku, kterou můžete dát lidem na intranet
nebo k výplatní pásce.

Mám ji poslat?

Marek Marek
```

### D3 · Stavební a instalační firma

**Předmět:** Zákazník chce, ale „nemá na to"? Vyřídím mu úvěr bez úroku
**Varianta:** Financování pro vaše zákazníky

```
Dobrý den, {{jmeno}},

děláte {{obor: zateplení / okna / tepelná čerpadla / fotovoltaiku}}.
Kolik zakázek vám letos spadlo, protože zákazník neměl peníze?

Na vaši práci teď jde úvěr, ze kterého úroky platí stát:
{{priklad: okna 12 000 Kč za m² / čerpadlo 350 000 Kč / fotovoltaika do 400 000 Kč}}.
Zákazník splácí jen to, co si půjčil.

Háček je v tom, že úvěr schvaluje banka. To je moje práce:
ověřím bonitu, vyřídím úvěr a když je potřeba, i dofinancování zbytku.
Vy děláte svou práci a dostanete zaplaceno.

Mám kalkulačku, kterou můžete zákazníkovi ukázat přímo u nabídky:
{{odkaz}}

Zavoláme si na deset minut?

Marek Marek
+420 778 511 166
```

---

## Sada E · Po prověrce

### E1 · Vychází to

**Předmět:** Vychází to. Co bude dál a co si připravit

```
Dobrý den, {{jmeno}},

dobrá zpráva: podle toho, co jsme prošli, by vám banka úvěr
kolem {{uver}} Kč měla schválit. Definitivně rozhodne až po
podání žádosti.

Co bude dál:
1. Předám vás kolegům z {{partner}}. Ozvou se do {{lhuta}}.
2. Přijede odborník, změří dům a připraví podklady.
3. Podají žádost. Po rozhodnutí fondu vyřídím úvěr.

Co si připravit:
- občanský průkaz
- výpis z katastru, nebo aspoň adresu a číslo popisné
- vyúčtování energií za poslední rok (plyn, elektřina, uhlí, dřevo)
- stavební výkresy domu, pokud je máte
- potvrzení o příjmu, nebo dvě poslední daňová přiznání
- nabídky od firem, pokud už nějaké máte

Kdyby cokoli nebylo jasné, volejte.

Marek Marek
```

### E2 · Zatím to nevychází

**Předmět:** Teď to nevychází. Tady je proč a co s tím

```
Dobrý den, {{jmeno}},

slíbil jsem, že řeknu na rovinu, i když to nebude příjemné:
v téhle podobě by vám banka úvěr nejspíš neschválila.

Důvod: {{duvod}}

Co se s tím dá dělat:
- {{moznost_1: menší rozsah, třeba jen okna a čerpadlo}}
- {{moznost_2: spolužadatel z rodiny}}
- {{moznost_3: nejdřív doplatit / sloučit stávající půjčky}}
{{- máte-li nízký příjem, může se vás týkat přímá dotace NZÚ Light}}

Nic jste neplatil(a) a nic neplatíte. Kdybyste chtěl(a) některou
z cest projít, ozvěte se.

Marek Marek
```

---

## Předměty na zkoušku (A/B)

Když budete testovat, měňte jen předmět a nechte běžet aspoň na 200 adresách.

| Typ | Předmět |
|---|---|
| číslo | Milion na opravu domu: 5 556 Kč měsíčně |
| otázka | Řešíte ještě ten dům? |
| novinka | Místo dotace teď stát platí úroky |
| háček | Kde je u úvěru bez úroku háček |
| osobní | Krátká otázka k vašemu domu |
