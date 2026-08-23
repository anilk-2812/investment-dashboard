// Normalizes AMFI's category label variants (they've been renamed over the
// years; older schemes sometimes still carry the old label) into a fixed
// set of buckets this dashboard tracks. Equity-oriented categories only —
// aligned to the "growth over 3-5 years" framing this tool screens for.
const CATEGORY_MATCHERS = [
  { key: "LARGE_CAP", label: "Large Cap", test: (c) => /large\s*cap/i.test(c) && !/large\s*&?\s*mid/i.test(c) },
  { key: "MID_CAP", label: "Mid Cap", test: (c) => /mid\s*cap/i.test(c) && !/large\s*&?\s*mid/i.test(c) && !/small/i.test(c) },
  { key: "SMALL_CAP", label: "Small Cap", test: (c) => /small\s*cap/i.test(c) },
  { key: "FLEXI_CAP", label: "Flexi Cap", test: (c) => /flexi\s*cap/i.test(c) },
  { key: "MULTI_CAP", label: "Multi Cap", test: (c) => /multi\s*cap/i.test(c) },
  { key: "ELSS", label: "ELSS (Tax Saving)", test: (c) => /elss|tax\s*sav/i.test(c) },
  { key: "AGGRESSIVE_HYBRID", label: "Aggressive Hybrid", test: (c) => /aggressive\s*hybrid/i.test(c) },
];

function categorize(amfiCategory) {
  if (!amfiCategory) return null;
  for (const m of CATEGORY_MATCHERS) {
    if (m.test(amfiCategory)) return m.key;
  }
  return null;
}

function labelFor(key) {
  const m = CATEGORY_MATCHERS.find((m) => m.key === key);
  return m ? m.label : key;
}

module.exports = { CATEGORY_MATCHERS, categorize, labelFor };
