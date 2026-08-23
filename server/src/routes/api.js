const express = require("express");
const { state, runStockRefresh, runFundRefresh } = require("../cache/store");
const { FACTORS } = require("../scoring/stockScore");
const { CATEGORY_MATCHERS } = require("../data/fundCategories");

const router = express.Router();

router.get("/health", (req, res) => res.json({ ok: true }));

router.get("/meta", (req, res) => {
  res.json({
    stocks: {
      status: state.stocks.status,
      fetchedAt: state.stocks.fetchedAt,
      count: state.stocks.data.length,
      errorCount: state.stocks.errors.length,
      errors: state.stocks.errors,
    },
    funds: {
      status: state.funds.status,
      fetchedAt: state.funds.fetchedAt,
      count: state.funds.data.length,
      errorCount: state.funds.errors.length,
      errors: state.funds.errors,
    },
    scoringFactors: FACTORS.map((f) => ({ key: f.key, label: f.label, weight: f.weight, higherIsBetter: f.higherIsBetter })),
    fundCategories: CATEGORY_MATCHERS.map((c) => ({ key: c.key, label: c.label })),
    sources: {
      stockQuotes: "Yahoo Finance (unofficial, ~15-20min delayed NSE quotes)",
      stockUniverse: "NSE official Nifty 50 constituent list",
      fundIdentity: "AMFI official daily NAV feed",
      fundHistory: "mfapi.in (republishes AMFI historical NAV data)",
    },
  });
});

router.get("/stocks", (req, res) => {
  const list = state.stocks.data.map(({ priceHistory, ...rest }) => rest);
  res.json({ fetchedAt: state.stocks.fetchedAt, status: state.stocks.status, stocks: list });
});

router.get("/stocks/:symbol", (req, res) => {
  const stock = state.stocks.data.find((s) => s.symbol.toUpperCase() === req.params.symbol.toUpperCase());
  if (!stock) return res.status(404).json({ error: "Stock not found." });
  res.json(stock);
});

router.get("/funds", (req, res) => {
  const { category } = req.query;
  let list = state.funds.data;
  if (category) list = list.filter((f) => f.categoryKey === category);
  const trimmed = list.map(({ navHistory, ...rest }) => rest);
  res.json({ fetchedAt: state.funds.fetchedAt, status: state.funds.status, funds: trimmed });
});

router.get("/funds/:schemeCode", (req, res) => {
  const fund = state.funds.data.find((f) => f.schemeCode === req.params.schemeCode);
  if (!fund) return res.status(404).json({ error: "Fund not found." });
  res.json(fund);
});

router.post("/refresh", async (req, res) => {
  const { target } = req.body || {};
  if (target === "funds") await runFundRefresh();
  else if (target === "stocks") await runStockRefresh();
  else {
    await Promise.all([runStockRefresh(), runFundRefresh()]);
  }
  res.json({ ok: true, refreshedAt: new Date().toISOString() });
});

module.exports = router;
