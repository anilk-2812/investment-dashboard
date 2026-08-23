export interface ScoreFactor {
  key: string;
  label: string;
  raw: number | null;
  isPercent: boolean;
  percentile: number | null;
  weight: number;
}

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  yahooSymbol: string;
  currentPrice: number | null;
  marketCap: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  trailingPE: number | null;
  forwardPE: number | null;
  priceToBook: number | null;
  pegRatio: number | null;
  returnOnEquity: number | null;
  debtToEquity: number | null;
  revenueGrowth: number | null;
  earningsGrowth: number | null;
  profitMargins: number | null;
  cagr1y: number | null;
  cagr3y: number | null;
  cagr5y: number | null;
  screenerScore: number | null;
  scoreBreakdown: ScoreFactor[];
  scoreCoverage: number;
  rank: number;
  priceHistory?: { t: number; close: number }[];
}

export interface Fund {
  schemeCode: string;
  isin: string | null;
  name: string;
  amc: string;
  categoryKey: string;
  categoryLabel: string;
  currentNav: number | null;
  navDate: string;
  cagr1y: number | null;
  cagr3y: number | null;
  cagr5y: number | null;
  categoryRank: number;
  categorySize: number;
  positiveAcrossWindows: boolean;
  navHistory?: { date: string; nav: number }[];
}

export interface Meta {
  stocks: { status: string; fetchedAt: string | null; count: number; errorCount: number; errors: unknown[] };
  funds: { status: string; fetchedAt: string | null; count: number; errorCount: number; errors: unknown[] };
  scoringFactors: { key: string; label: string; weight: number; higherIsBetter: boolean }[];
  fundCategories: { key: string; label: string }[];
  sources: Record<string, string>;
}
