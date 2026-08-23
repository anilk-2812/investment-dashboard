// Funds are ranked within their own category by 3yr CAGR (the closest fit to
// a 3-5yr horizon), tie-broken by 5yr CAGR when available. This is a
// historical-performance ranking, not a forecast of future returns.

function rankFunds(funds) {
  const byCategory = {};
  funds.forEach((f) => {
    (byCategory[f.categoryKey] = byCategory[f.categoryKey] || []).push(f);
  });

  Object.values(byCategory).forEach((group) => {
    group.sort((a, b) => {
      const aKey = a.cagr3y ?? -Infinity;
      const bKey = b.cagr3y ?? -Infinity;
      if (bKey !== aKey) return bKey - aKey;
      return (b.cagr5y ?? -Infinity) - (a.cagr5y ?? -Infinity);
    });
    group.forEach((f, i) => {
      f.categoryRank = i + 1;
      f.categorySize = group.length;
      f.positiveAcrossWindows =
        [f.cagr1y, f.cagr3y, f.cagr5y].filter((v) => v !== null).length > 0 &&
        [f.cagr1y, f.cagr3y, f.cagr5y].every((v) => v === null || v > 0);
    });
  });

  return funds;
}

module.exports = { rankFunds };
