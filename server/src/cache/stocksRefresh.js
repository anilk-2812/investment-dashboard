const { fetchNifty50 } = require("../sources/nse");
const { fetchChart, fetchQuoteSummary, computeCagr, raw } = require("../sources/yahoo");
const { mapWithConcurrency } = require("./pool");

async function refreshStocks() {
  const constituents = await fetchNifty50();

  const rows = await mapWithConcurrency(constituents, 6, async (stock) => {
    const [chart, summary] = await Promise.all([
      fetchChart(stock.yahooSymbol, "5y", "1mo"),
      fetchQuoteSummary(stock.yahooSymbol),
    ]);

    const cagr1 = computeCagr(chart.timestamps, chart.closes, 1);
    const cagr3 = computeCagr(chart.timestamps, chart.closes, 3);
    const cagr5 = computeCagr(chart.timestamps, chart.closes, 5);

    const price = summary.price || {};
    const summaryDetail = summary.summaryDetail || {};
    const keyStats = summary.defaultKeyStatistics || {};
    const financialData = summary.financialData || {};

    return {
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.sector,
      yahooSymbol: stock.yahooSymbol,
      currentPrice: raw(price.regularMarketPrice) ?? raw(financialData.currentPrice),
      marketCap: raw(price.marketCap),
      fiftyTwoWeekHigh: raw(summaryDetail.fiftyTwoWeekHigh),
      fiftyTwoWeekLow: raw(summaryDetail.fiftyTwoWeekLow),
      trailingPE: raw(summaryDetail.trailingPE),
      forwardPE: raw(summaryDetail.forwardPE),
      priceToBook: raw(keyStats.priceToBook),
      pegRatio: raw(keyStats.pegRatio),
      returnOnEquity: raw(financialData.returnOnEquity), // fraction, e.g. 0.18 = 18%
      debtToEquity: raw(financialData.debtToEquity),
      revenueGrowth: raw(financialData.revenueGrowth), // fraction YoY
      earningsGrowth: raw(financialData.earningsGrowth), // fraction YoY
      profitMargins: raw(financialData.profitMargins),
      cagr1y: cagr1,
      cagr3y: cagr3,
      cagr5y: cagr5,
      priceHistory: chart.timestamps.map((t, i) => ({ t, close: chart.closes[i] })).filter((p) => p.close != null),
    };
  });

  const errors = [];
  const ok = [];
  rows.forEach((r, i) => {
    if (r && r.__error) errors.push({ symbol: constituents[i].symbol, error: r.__error });
    else ok.push(r);
  });

  return { stocks: ok, errors, fetchedAt: new Date().toISOString() };
}

module.exports = { refreshStocks };
