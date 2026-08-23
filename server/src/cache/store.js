const { refreshStocks } = require("./stocksRefresh");
const { refreshFunds } = require("./fundsRefresh");
const { scoreStocks } = require("../scoring/stockScore");
const { rankFunds } = require("../scoring/fundScore");

const STOCK_REFRESH_MS = 20 * 60 * 1000; // Yahoo quotes run ~15-20min delayed anyway
const FUND_REFRESH_MS = 6 * 60 * 60 * 1000; // AMFI NAVs publish once/day; refresh a few times in case of a late post

const state = {
  stocks: { data: [], fetchedAt: null, errors: [], status: "pending" },
  funds: { data: [], fetchedAt: null, errors: [], status: "pending" },
};

async function runStockRefresh() {
  state.stocks.status = "refreshing";
  try {
    const { stocks, errors, fetchedAt } = await refreshStocks();
    state.stocks = { data: scoreStocks(stocks), fetchedAt, errors, status: "ready" };
    console.log(`[stocks] refreshed ${stocks.length} (${errors.length} errors) at ${fetchedAt}`);
  } catch (err) {
    state.stocks.status = "error";
    state.stocks.errors = [{ error: err.message }];
    console.error("[stocks] refresh failed:", err.message);
  }
}

async function runFundRefresh() {
  state.funds.status = "refreshing";
  try {
    const { funds, errors, fetchedAt } = await refreshFunds();
    state.funds = { data: rankFunds(funds), fetchedAt, errors, status: "ready" };
    console.log(`[funds] refreshed ${funds.length} (${errors.length} errors) at ${fetchedAt}`);
  } catch (err) {
    state.funds.status = "error";
    state.funds.errors = [{ error: err.message }];
    console.error("[funds] refresh failed:", err.message);
  }
}

function start() {
  runStockRefresh();
  runFundRefresh();
  setInterval(runStockRefresh, STOCK_REFRESH_MS);
  setInterval(runFundRefresh, FUND_REFRESH_MS);
}

module.exports = { state, start, runStockRefresh, runFundRefresh };
