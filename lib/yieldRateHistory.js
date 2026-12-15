// Historical annual dividend rates (% of $100 par = $ per share per year)
// Add a new entry each month when issuers announce rate updates.
// Each entry's rate applies from its `from` date until the next entry.
export const YIELD_RATE_HISTORY = {
  // Source: Strategy IR / Nasdaq dividend history
  // Add a new entry each month when Strategy announces the next rate.
  STRC: [
    { from: '2025-07-30', annualRate:  9.00 }, // IPO date
    { from: '2025-09-01', annualRate: 10.00 },
    { from: '2025-10-01', annualRate: 10.25 },
    { from: '2025-11-01', annualRate: 10.50 },
    { from: '2026-01-01', annualRate: 11.00 },
    { from: '2026-02-01', annualRate: 11.25 },
    { from: '2026-03-01', annualRate: 11.50 },
    { from: '2026-07-01', annualRate: 12.00 }, // first semi-monthly period at the new rate; confirmed via Strategy IR dividends page (July 2026 #1, record 07/15/2026)
  ],
  // Source: Strive IR / Nasdaq dividend history
  SATA: [
    { from: '2025-11-10', annualRate: 12.00 }, // IPO date
    { from: '2026-01-01', annualRate: 12.25 }, // announced Dec 15 2025, effective Jan payment
    { from: '2026-03-11', annualRate: 12.75 }, // announced Mar 11 2026
    { from: '2026-04-15', annualRate: 13.00 }, // announced Apr 15 2026
    { from: '2026-12-01', annualRate: 13.25 }, // announced Nov 12 2026 8-K, effective for periods commencing on or after Dec 1 2026
    { from: '2027-01-01', annualRate: 13.50 }, // announced Dec 15 2026 8-K, effective for periods commencing on or after Jan 1 2027
  ],
  // Source: Bitmine 8-K announcing the Series A Preferred — fixed rate, no adjustments expected
  BMNP: [
    { from: '2026-06-16', annualRate: 9.50 }, // listing date
  ],
  // Strategy's fixed-rate preferreds — rates never change (source: Strategy 8-Ks / strategy.com).
  // STRD is non-cumulative; STRK is convertible into MSTR; STRE is euro-denominated (€100 stated).
  STRK: [{ from: '2025-02-05', annualRate: 8.00 }],
  STRF: [{ from: '2025-03-26', annualRate: 10.00 }],
  STRD: [{ from: '2025-06-10', annualRate: 10.00 }],
  STRE: [{ from: '2025-11-07', annualRate: 10.00 }],
  // Strive's proposed 15% Series A Perpetual SATS Preferred (announced 13 Oct 2026, not yet priced).
  SATS: [{ from: '2026-10-13', annualRate: 15.00 }],
  // Source: DeFi Development Corp. FWP/424B5 pricing supplements for the Variable Rate
  // Series C Perpetual Preferred ("CHAD Stock") — management can adjust the rate to keep
  // the price within a stated long-term range, reviewed monthly or more often.
  CHAD: [
    { from: '2026-09-08', annualRate: 13.00 }, // IPO closing date
    { from: '2026-11-01', annualRate: 14.00 }, // announced Oct 15, 2026 (8-K); DeFi Development Corp raises CHAD rate 13% -> 14%, effective for dividend periods commencing Nov 1, 2026 (corrected from the Nov 2 date in the press release paraphrase -- the 8-K's own Item 8.01 text says "effective for periods commencing on or after November 1, 2026")
  ],
  // Source: The Smarter Web Company's MORE preferred prospectus / 29 Sep 2026 RNS — cumulative,
  // variable weekly dividend, initial 12% p.a. of the £100 reference value; the board may vary
  // the rate within prospectus parameters and may suspend payments. Admission 14 Oct 2026.
  MORE: [
    { from: '2026-10-14', annualRate: 12.00 }, // admission to the LSE Main Market
  ],
};

export function getRateForDate(ticker, dateStr) {
  const history = YIELD_RATE_HISTORY[ticker];
  if (!history || history.length === 0) return null;
  const eligible = history.filter(e => e.from <= dateStr);
  if (eligible.length === 0) return null;
  return eligible.reduce((latest, e) => (e.from > latest.from ? e : latest)).annualRate;
}
