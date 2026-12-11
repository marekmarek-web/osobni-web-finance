/* Společné výpočetní jádro webu (MM_FIN): datované předpoklady a finanční matematika.
   Používá ho /fa/ a průvodce cíli; testy v scripts/fin/fin-core.test.js (node --test).
   Konvence (strategie 2027, kap. 6):
   - roční výnos na měsíční převádím geometricky: (1 + r)^(1/12) − 1, ne r / 12,
   - reálný výnos = (1 + nominální) / (1 + inflace) − 1, ne rozdíl sazeb,
   - roční náklad investice se strhává z majetku: (1 + hrubý) × (1 − náklad) − 1,
   - u úvěru počítám jako banky: roční sazba / 12, anuita.
   Nic tu nesahá na stránku, úložiště ani síť. */
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.MM_FIN = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Datované předpoklady. Měnit jen s datem ověření a zdrojem; stránka „Jak počítám“ je z nich vypisuje. */
  const PARAMS = {
    version: '2026-12',
    checked: '11. 12. 2026',
    inflation: {
      value: 2.5, options: [2, 2.5, 3, 4],
      note: 'Inflace v říjnu 2026 byla 2,4 % (ČSÚ), prognóza ČNB je 2,1 % pro rok 2026, 3,2 % pro 2027 a 2,3 % pro 2028. 2,5 % je zvolený předpoklad, ne cíl ČNB.',
    },
    fee: {
      value: 1, min: 0, max: 3,
      note: 'Roční náklad investice strhávaný z majetku. Modelový předpoklad, skutečné náklady záleží na konkrétní smlouvě.',
    },
    /* Hrubé roční výnosy jsou stejné jako v průvodci cíli (5, 7 a 9 %). Žádný scénář není „ten správný“. */
    scenarios: [
      { key: 'a', label: 'Opatrný', gross: 5 },
      { key: 'b', label: 'Střední', gross: 7 },
      { key: 'c', label: 'Vyšší', gross: 9 },
    ],
    withdrawal: {
      value: 3, options: [3, 3.5, 4],
      reference: [
        { rate: 2.26, note: 'Studie na datech mnoha zemí (Anarkulova a kol., 2022)' },
        { rate: 3, note: 'Opatrnější předpoklad' },
        { rate: 3.5, note: 'Střední předpoklad' },
        { rate: 4, note: '„Pravidlo 4 %“ z amerických dat, není to jistota' },
      ],
    },
  };

  const pct = (p) => (+p || 0) / 100;
  const isNum = (v) => typeof v === 'number' && isFinite(v);

  /* Roční sazba v % → měsíční sazba (desetinné číslo), geometricky. */
  function monthlyRate(annualPct) { return Math.pow(1 + pct(annualPct), 1 / 12) - 1; }
  /* Reálná sazba v % z nominální a inflace v %. */
  function realRate(nominalPct, inflPct) { return ((1 + pct(nominalPct)) / (1 + pct(inflPct)) - 1) * 100; }
  /* Výnos po ročním nákladu strhávaném z majetku, v %. */
  function netOfFee(grossPct, feePct) { return ((1 + pct(grossPct)) * (1 - pct(feePct)) - 1) * 100; }
  /* Reálný výnos scénáře po nákladech a inflaci, v %. */
  function scenarioReal(grossPct, feePct, inflPct) { return realRate(netOfFee(grossPct, feePct), inflPct); }

  /* Kolik bude za `years` let stát to, co dnes stojí `amount`. */
  function inflate(amount, inflPct, years) { return amount * Math.pow(1 + pct(inflPct), years); }
  /* Kupní síla budoucí částky v dnešních korunách. */
  function deflate(amount, inflPct, years) { return amount / Math.pow(1 + pct(inflPct), years); }

  /* Jednorázová částka za `years` let při ročním výnosu a ročním nákladu. */
  function fvLump(amount, grossPct, feePct, years) { return amount * Math.pow(1 + pct(netOfFee(grossPct, feePct || 0)), years); }

  /* Hodnota pravidelného měsíčního vkladu (a počáteční částky) po `months` měsících.
     timing 'end' = vklad na konci měsíce, 'begin' = na začátku. growthPct = roční navýšení vkladu (od 13. měsíce). */
  function fvMonthly(o) {
    const m = monthlyRate(o.annualPct), n = Math.max(0, Math.round(o.months || 0));
    const g = pct(o.growthPct), begin = o.timing === 'begin';
    let bal = +o.initial || 0, dep = +o.monthly || 0;
    for (let i = 0; i < n; i++) {
      if (i > 0 && i % 12 === 0) dep *= 1 + g;
      if (begin) bal += dep;
      bal *= 1 + m;
      if (!begin) bal += dep;
    }
    return bal;
  }

  /* Měsíční vklad, se kterým se z `initial` dostanu za `months` měsíců na `target` při ročním výnosu (vklad na konci měsíce).
     Vrací 0, když už počáteční částka stačí, a null pro nulovou dobu. */
  function pmtToTarget(target, months, annualPct, initial) {
    const n = Math.round(months || 0);
    if (n <= 0) return null;
    const m = monthlyRate(annualPct), grow = Math.pow(1 + m, n);
    const need = target - (+initial || 0) * grow;
    if (need <= 0) return 0;
    return m === 0 ? need / n : (need * m) / (grow - 1);
  }

  /* Anuitní splátka úvěru: roční sazba / 12, jak počítají banky. */
  function annuity(principal, annualPct, months) {
    const r = pct(annualPct) / 12, n = Math.round(months);
    if (n <= 0) return null;
    if (r === 0) return principal / n;
    return (principal * r) / (1 - Math.pow(1 + r, -n));
  }

  /* Kapitál, ze kterého lze `years` let vyplácet `monthly` (v dnešních korunách) při reálném výnosu; výplata na začátku měsíce. */
  function capitalForRent(monthly, years, realPct) {
    const m = monthlyRate(realPct), n = Math.round(years * 12);
    if (m === 0) return monthly * n;
    return monthly * ((1 - Math.pow(1 + m, -n)) / m) * (1 + m);
  }

  /* Kapitál podle míry čerpání: roční renta / míra. */
  function capitalForWithdrawal(annualRent, ratePct) { return ratePct > 0 ? annualRent / pct(ratePct) : null; }

  /* Za kolik let se z majetku `assets` a měsíčního vkladu dostanu na `target` (vše v dnešních korunách, reálný výnos).
     Krokuje po měsících; vrací roky (měsíce / 12) nebo null, když to do `maxYears` nejde. */
  function yearsToTarget(assets, monthly, target, realPct, maxYears) {
    const m = monthlyRate(realPct), cap = Math.round((maxYears || 80) * 12);
    let bal = +assets || 0;
    if (bal >= target) return 0;
    for (let i = 1; i <= cap; i++) {
      bal = bal * (1 + m) + (+monthly || 0);
      if (bal >= target) return i / 12;
    }
    return null;
  }

  /* Kolik měsíců výdajů pokryje hotovost. */
  function reserveMonths(cash, monthlyExpenses) { return monthlyExpenses > 0 ? (+cash || 0) / monthlyExpenses : null; }

  /* Podíl části na celku v %, bezpečně pro nulu. */
  function share(part, whole) { return whole > 0 ? (part / whole) * 100 : null; }

  return {
    PARAMS, isNum, monthlyRate, realRate, netOfFee, scenarioReal, inflate, deflate, fvLump, fvMonthly,
    pmtToTarget, annuity, capitalForRent, capitalForWithdrawal, yearsToTarget, reserveMonths, share,
  };
});
