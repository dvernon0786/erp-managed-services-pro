// Vanilla-JS ROI calculator. Formulas are the exact ones already published
// in each page's "Calculation model" table — this script does not introduce
// any new formula, only computes the ones already stated in the page.
//
// Interpretive note (documented, not silently invented): the source
// "Calculation model" table refers to "provider SLA resolution time" as a
// distinct figure, but the "Input assumptions" table only supplies a single
// "Average P1 resolution time (current)" input plus a separately-stated
// "incidents typically reduce by 30-60% in year 1" range. There is no
// separate SLA-hours input in the source content. The honest mechanical
// mapping used here: post-transition resolution time = current resolution
// time reduced by the stated incident-reduction percentage. See HANDSOFF.md.
(function () {
  const panel = document.getElementById('roi-calculator');
  if (!panel) return;
  const config = JSON.parse(panel.dataset.config);
  const resultEl = document.getElementById('roi-result');
  const captionEl = document.getElementById('roi-caption');

  function val(id) {
    const el = document.getElementById(id);
    return el ? parseFloat(el.value) || 0 : 0;
  }

  function fmtCurrency(n) {
    const sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  }

  function compute() {
    const headcount = val('headcount');
    const costPerFte = val('costPerFte');
    const vendorSupportFee = val('vendorSupportFee');
    const incidentsPerYr = val('incidentsPerYr');
    const resolutionHours = val('resolutionHours');
    const p1HourlyCost = val('p1HourlyCost');
    const reductionPct = val('reductionPct');
    const managedFeeMonthly = val('managedFeeMonthly');

    const internalCost = headcount * costPerFte;
    const currentDowntimeCost = incidentsPerYr * resolutionHours * p1HourlyCost;
    const totalCurrentCost = internalCost + currentDowntimeCost + vendorSupportFee;

    const postResolutionHours = resolutionHours * (1 - reductionPct / 100);
    const newDowntimeCost = incidentsPerYr * postResolutionHours * p1HourlyCost;
    const managedAnnual = managedFeeMonthly * 12;

    const netAnnual = totalCurrentCost - (managedAnnual + newDowntimeCost);

    resultEl.textContent = fmtCurrency(netAnnual) + ' / yr';
    captionEl.textContent = netAnnual >= 0
      ? 'Estimated net annual saving vs. your current cost of internal support, vendor fees, and downtime.'
      : 'At these inputs, managed services costs more than your current internal + downtime cost — adjust the figures above to match your environment.';
  }

  panel.querySelectorAll('input').forEach(function (input) {
    input.addEventListener('input', compute);
  });
  compute();
})();
