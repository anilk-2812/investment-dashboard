const { fetchAllSchemes, directGrowthOnly } = require("../sources/amfi");
const { fetchHistory, computeCagrFromHistory } = require("../sources/mfapi");
const { categorize, labelFor } = require("../data/fundCategories");
const { mapWithConcurrency } = require("./pool");

async function refreshFunds() {
  const all = await fetchAllSchemes();
  const dg = directGrowthOnly(all);

  const targeted = dg
    .map((s) => ({ ...s, categoryKey: categorize(s.category) }))
    .filter((s) => s.categoryKey);

  const rows = await mapWithConcurrency(targeted, 10, async (fund) => {
    const history = await fetchHistory(fund.schemeCode);
    const cagr1 = computeCagrFromHistory(history, 1);
    const cagr3 = computeCagrFromHistory(history, 3);
    const cagr5 = computeCagrFromHistory(history, 5);
    const navHistory = history
      .slice(0, 260) // most recent ~1yr of daily NAVs (newest-first from mfapi) for the sparkline
      .map((h) => ({ date: h.date, nav: Number(h.nav) }))
      .reverse();

    return {
      schemeCode: fund.schemeCode,
      isin: fund.isin,
      name: fund.name,
      amc: fund.amc,
      categoryKey: fund.categoryKey,
      categoryLabel: labelFor(fund.categoryKey),
      currentNav: fund.nav,
      navDate: fund.date,
      cagr1y: cagr1,
      cagr3y: cagr3,
      cagr5y: cagr5,
      navHistory,
    };
  });

  const errors = [];
  const ok = [];
  rows.forEach((r, i) => {
    if (r && r.__error) errors.push({ scheme: targeted[i].name, error: r.__error });
    else ok.push(r);
  });

  return { funds: ok, errors, fetchedAt: new Date().toISOString() };
}

module.exports = { refreshFunds };
