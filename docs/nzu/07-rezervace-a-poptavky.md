# 07 · Rezervace, poptávky a měření

## 1. Jak to je dnes

- **Rezervace** vede na `https://www.aidvisora.cz/rezervace/1723b4301ef60ae9c05396b7e608f2b622ce` (otevře se v nové kartě). Téma a způsob schůzky si klient vybírá až v Aidvisoře. Seznam témat se nastavuje v Aidvisoře, **ne v tomto repozitáři**.
- **Poptávky z formulářů** posílá `assets/js/ui.js` (funkce `sendLead`) jako JSON na `https://www.aidvisora.cz/api/public/web-leads/wlf_…`. Odesílá všechna pole formuláře, `stranka` (cesta) a při zaškrtnutí `vypocet` (text z `window.MM_summary()`).
- **Dialog** `#kontakt-okno` má dvě volby: rezervace, nebo krátká odpověď. Předmět se předává atributem `data-contact`.

## 2. Co přidat v Aidvisoře (mimo tento repozitář)

1. **Nové téma rezervace:** „Oprava domu: úvěr bez úroku (Nová zelená úsporám)". Délka 20 minut, výchozí způsob telefon.
2. **Tři otázky v rezervačním formuláři** (nepovinné, ať neodradí):
   - Co chcete udělat? *celý dům / okna a dveře / zateplení / topení / fotovoltaika / ještě nevím*
   - Na koho je dům napsaný? *na mě / na rodinu / na firmu / teprve kupuji*
   - Kdy byl dům zhruba postavený?
3. **Přímý odkaz s předvybraným tématem.** Zjistit, jestli rezervační adresa umí parametr (například `?tema=nzu`). Pokud ne, doplnit ho v Aidvisoře. Bez toho klient z landing page přistane na obecném výběru a část jich odpadne.
4. **Předání výpočtu do rezervace.** Ideálně parametr `?poznamka=` s textem shrnutí z kalkulačky, aby se uložil k rezervaci. Pokud to Aidvisora neumí, použít náhradní cestu z kap. 3.
5. **Štítky u kontaktu:** `nzu` + segment (`babicka`, `kupuje`, `dilci`, `komplexni`, `firma`, `partner`).
6. **Potvrzovací e-mail po rezervaci** (text):

```
Dobrý den,

termín máte potvrzený: {{datum}} v {{cas}}, zavolám vám na {{telefon}}.

Ať to máme za 20 minut hotové, připravte si prosím:
- kolik zhruba čistého měsíčně vyděláváte (vy a partner/ka)
- jaké splátky teď platíte
- co chcete na domě udělat a kdy byl postavený

Nic dalšího není potřeba. Když se termín nehodí, změníte ho tady: {{zmena}}

Marek Marek · +420 778 511 166
```

## 3. Co změnit na webu

**Tlačítka na rezervaci na stránce NZÚ** dostanou odkaz s tématem (až bude parametr existovat). Do té doby:

- před otevřením rezervace odeslat přes `sendLead` tichou poptávku `typ: "nzu-rezervace-klik"` s výpočtem, **jen pokud už člověk dal e-mail nebo telefon**. Bez kontaktu neposílat nic.

**Nová pole v poptávce** (skrytá, doplňuje skript):

| Pole | Hodnota | K čemu |
|---|---|---|
| `tema` | `nzu` | filtr v Aidvisoře |
| `typ` | `nzu-vypocet` / `nzu-dotaz` / `nzu-rezervace-klik` / `nzu-firma` | co člověk chtěl |
| `segment` | z odpovědí ve formuláři | komu volat dřív |
| `vypocet` | text z `MM_summary` (soubor 05, kap. 6) | příprava na hovor |
| `utm_source`, `utm_medium`, `utm_campaign` | z adresy, uložit do `sessionStorage` | odkud přišel |
| `partner` | z `?partner=` | doporučení od partnerů |

Ověřit, že koncový bod Aidvisory neznámá pole přijme a zobrazí. Pokud ne, poskládat je do jednoho textového pole `poznamka`.

**E-mail s výpočtem (C1).** Dvě možnosti:

- a) Aidvisora po přijetí poptávky s `typ: "nzu-vypocet"` pošle šablonu C1 a naplánuje C2–C4. Čistší, pokud Aidvisora umí série.
- b) Web pošle C1 sám přes existující Resend (vzor v `api/send-report.js`), C2–C4 se zatím posílají ručně z Aidvisory.

Doporučuji začít variantou b), ať kalkulačka funguje hned, a sérii doplnit, až budou první desítky poptávek.

**Stránka `/rezervace/`:** do věty „Vyberete si způsob a téma" není potřeba zasahovat. Přidat jen do seznamu pod tím jednu dlaždici: „Opravujete dům? Úvěr bez úroku z Nové zelené úsporám" s odkazem na pilíř.

## 4. Měření (GA4, jen se souhlasem s cookies)

Web už GA4 se souhlasem má. Přidat události:

| Událost | Kdy | Parametry |
|---|---|---|
| `nzu_calc_start` | první pohyb posuvníkem nebo zaškrtnutí opatření | `rezim` (rychle / dum) |
| `nzu_calc_result` | zobrazení výsledku v režimu „Podle mého domu" | `uver`, `doba`, `rozsah` |
| `nzu_email_vypocet` | odeslán e-mail s výpočtem | `uver` |
| `nzu_rezervace_klik` | klik na rezervaci | `misto` (hero / kalkulacka / konec) |
| `nzu_dotaz_odeslan` | odeslán krátký dotaz | `segment` |
| `nzu_tel_klik` | klik na telefon | `misto` |
| `nzu_faq_open` | rozbalení otázky | `otazka` |

`nzu_faq_open` ukáže, čemu lidé nerozumí. Podle toho pište další články a reely.

Bez souhlasu s cookies se neměří nic. Poptávky se ale do Aidvisory ukládají vždy, takže základní čísla (kolik poptávek, odkud) máte i bez GA.

## 5. Ochrana osobních údajů

- U formuláře „Poslat výpočet na e-mail" stačí e-mail. Souhlas se zasíláním dalších zpráv (C2–C4) je **zvláštní nezaškrtnuté políčko**. Bez něj odejde jen C1.
- Příjem a splátky zadané v kalkulačce se odešlou jen tehdy, když člověk zaškrtne „Přiložit můj výpočet". Stejně to web dělá už teď.
- Doplnit do `/gdpr/` jednu větu o předání kontaktu partnerské firmě: děje se **až se souhlasem klienta po prověrce**, ne automaticky z formuláře.
