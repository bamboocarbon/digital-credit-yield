import { getRateForDate } from './yieldRateHistory.js';

// Announced annual dividend rate as both a % yield and $ per share (equal because par = $100).
// Derived from yieldRateHistory.js for today's date — the single source of truth for rate
// changes, updated by hand or by the daily rate-check routine. Do not hardcode these values
// directly; add the new rate to YIELD_RATE_HISTORY instead.
const FALLBACK_RATES = { STRC: 12.00, SATA: 13.00, BMNP: 9.50, CHAD: 13.00, MORE: 12.00, STRK: 8.00, STRF: 10.00, STRD: 10.00, STRE: 10.00, SATS: 15.00 };
const TODAY = new Date().toISOString().split('T')[0];
export const ASSET_RATES = Object.fromEntries(
  Object.keys(FALLBACK_RATES).map(t => [t, getRateForDate(t, TODAY) ?? FALLBACK_RATES[t]])
);

// Stated/liquidation value per share — $100 for STRC/SATA/BMNP, but CHAD (DeFi
// Development Corp.'s Series C Preferred) has a $10 stated value instead. Every
// $-per-share calculation elsewhere (effective yield, per-payment amount, shares
// mode in the projector/differentiator) must scale off this, not assume $100.
export const PAR_VALUE = { STRC: 100, SATA: 100, BMNP: 100, CHAD: 10, MORE: 100, STRK: 100, STRF: 100, STRD: 100, STRE: 100, SATS: 100 };

// Trading currency per ticker. MORE (The Smarter Web Company) is a sterling preferred on the
// London Stock Exchange; everything else is USD. Use lib/currency.js for the symbol/formatting
// rather than hardcoding "$" — a £ ticker run through a "$" label is the exact bug this prevents.
// MORE's £100 is the *reference value* the dividend is calculated on (nominal value is £0.001);
// the retail offer price was £90.
export const CURRENCY = { STRC: 'USD', SATA: 'USD', BMNP: 'USD', CHAD: 'USD', MORE: 'GBP', STRK: 'USD', STRF: 'USD', STRD: 'USD', STRE: 'EUR', SATS: 'USD' };

// Yahoo Finance symbol where it differs from the display ticker (London listings carry ".L").
// Yahoo quotes .L securities in pence (currency "GBp") — fetchStockData.js divides by 100.
export const YAHOO_SYMBOL = { MORE: 'MORE.L' };

export const VALID_TICKERS = ['STRC', 'SATA', 'BMNP', 'CHAD', 'MORE', 'STRK', 'STRF', 'STRD', 'STRE', 'SATS'];

// Tickers with no usable Yahoo feed. STRE trades on the Luxembourg Euro MTF (indicative market-maker
// mid-price, no Yahoo quote), so its price is hand-kept from strategy.com's STRE page. Update when
// the page changes: price in EUR per share.
export const MANUAL_QUOTES = {
  STRE: { price: 79.0, asOf: '2026-10-13', source: 'strategy.com STRE page (indicative mid-price, € per share)' },
};

// Resolve a ?stock= query param to a valid, currently-visible ticker.
// Falls back to STRC for anything unknown.
export function resolveStock(param) {
  const t = String(param || '').toUpperCase();
  return VALID_TICKERS.includes(t) ? t : 'STRC';
}

// Tickers that have been announced but are not yet trading — show pre-IPO state instead of live price.
// BMNP began trading June 16, 2026, MORE on 14 Oct 2026 (removed once MORE.L quoted) and SATS on
// 20 Oct 2026 (Nasdaq: NasdaqGS 'SATS' confirmed as Strive, Inc. on Yahoo), so nothing currently
// belongs here.
export const PRE_LISTING_TICKERS = [];

// First trading day of MORE (LSE admission 8:00 BST, 14 Oct 2026). The daily/evening emails and
// the rocket video only start featuring MORE in their ticker rotation and snapshot strip from
// this date — before it there is no price to show. Their orange "Tracking …" header mentions MORE
// straight away, matching the website home page.
export const MORE_LIVE_FROM = '2026-10-14';
export const PRE_LISTING_NOTE = {
  MORE: 'Trading starts on the London Stock Exchange on 14 October 2026 — the live price will appear here once it does.',
};

// Each issuer's total treasury holdings of its underlying crypto asset — disclosed via 8-K
// or press release, kept in sync by the regulatory scan's daily Treasury & Holdings step
// (see project_dcy_regulatory_scan memory / the routine's own prompt). Update by hand if the
// scan ever misses one; these are the single source of truth every consumer imports from,
// found stale independently in three separate files before 2026-09-25 (STRC was hardcoded at
// 880,000 when Strategy actually held 846,000).
export const STRIVE_BTC_HOLDINGS = '44,444';
export const STRATEGY_BTC_HOLDINGS = '855,000';
export const BITMINE_ETH_HOLDINGS = '6,117,059';
export const DFDV_SOL_HOLDINGS = '2,643,916';
// The Smarter Web Company (LSE: SWC, parent of MORE) — total BTC held, from its RNS bitcoin-purchase
// announcements. Seeded from the 3 Aug 2026 RNS; the daily scan keeps it current (Step 9).
// 7 Dec 2026: sold 805 BTC (~£27.5M) to repay the Coinbase facility in full — holdings fell, not grew.
// 10 Dec 2026: bought 8.72 BTC (£339,174, avg £38,906/BTC), funded by Ordinary Shares ATM sales.
// 11 Dec 2026: bought 0.59 BTC (£21,548, avg £36,769/BTC), funded by selling 250 MORE treasury
// preferred shares at £86.50/share (first disclosed treasury-share resale, not a Tennyson ATM sale).
// 24 Dec 2026: bought 11.41 BTC (£412,793, avg £36,170/BTC) — first update under the Bitcoin
// Accumulation Programme launched 21 Dec 2026, funded by Ordinary Shares ATM sales.
// 31 Dec 2026: bought 9.28 BTC (£354,594, avg £38,196/BTC) — second weekly update under the
// Bitcoin Accumulation Programme.
export const SMARTER_WEB_BTC_HOLDINGS = '2,130.00';

// Strategy stockholders approved calendar-day dividends for STRC on 28 Oct 2026 (8-K of that date;
// effective for record dates from 1 Nov 2026, each paid the next business day). STRF/STRK/STRD follow on
// 1 Jan 2027 (quarterly until then). The switch is evaluated from the clock so it flips on the day
// without a redeploy, in the browser or on a warm server.
export const DAILY_START = { STRC: '2026-11-01', STRF: '2027-01-01', STRK: '2027-01-01', STRD: '2027-01-01' };
export const STRC_DAILY_START = DAILY_START.STRC;
export const isDailyFor = (ticker, today = new Date().toISOString().slice(0, 10)) => !!DAILY_START[ticker] && today >= DAILY_START[ticker];
export const isStrcDaily = (today) => isDailyFor('STRC', today);
const DAILY_FREQ = { label: 'Daily', perYear: 365, perPeriod: 'day' };

// Dividend payment frequency per ticker
export const PAYMENT_FREQUENCY = {
  // Getters, not values: a server process can stay warm across the switch date, so these re-check the clock each read.
  get STRC() { return isDailyFor('STRC') ? DAILY_FREQ : { label: 'Semi-Monthly', perYear: 24, perPeriod: 'semi-month' }; },
  SATA: { label: 'Daily', perYear: 250, perPeriod: 'day' },
  BMNP: { label: 'Weekly',  perYear: 52, perPeriod: 'week'  },
  CHAD: { label: 'Daily', perYear: 250, perPeriod: 'day' },
  MORE: { label: 'Weekly', perYear: 52, perPeriod: 'week' },
  get STRK() { return isDailyFor('STRK') ? DAILY_FREQ : { label: 'Quarterly', perYear: 4, perPeriod: 'quarter' }; },
  get STRF() { return isDailyFor('STRF') ? DAILY_FREQ : { label: 'Quarterly', perYear: 4, perPeriod: 'quarter' }; },
  get STRD() { return isDailyFor('STRD') ? DAILY_FREQ : { label: 'Quarterly', perYear: 4, perPeriod: 'quarter' }; },
  STRE: { label: 'Quarterly', perYear: 4, perPeriod: 'quarter' },
  SATS: { label: 'Daily', perYear: 250, perPeriod: 'day' },
};

// Shareholders approved the move to semi-monthly on 8 June 2026; first actual
// semi-monthly payment is 15 July 2026 — until then STRC still pays monthly.
export const STRC_SEMI_MONTHLY_START = '2026-07-15';

// Per Bitmine's own 8-Ks announcing dividends on the Series A Preferred (BMNP), which
// began trading June 16, 2026 — NOT from Yahoo Finance, whose dividend feed for this
// newly-listed, non-standard-cadence security has been found unreliable (wrong dates and
// amounts that don't match any dividend Bitmine has actually declared). The first two
// payments are stubs covering the initial partial periods; the third (record 06/30,
// paid 07/10, $0.1056) is still below the ~$0.1827/share full weekly rate, so weekly
// payments may not have fully normalized yet — add each new confirmed payment here as
// Bitmine announces it, in both this schedule and data/dividends-BMNP.json.
export const BMNP_DIVIDEND_SCHEDULE = [
  { recordDate: '2026-06-12', paymentDate: '2026-06-22', amount: 0.316667 },
  { recordDate: '2026-06-16', paymentDate: '2026-06-26', amount: 0.105556 },
  { recordDate: '2026-06-30', paymentDate: '2026-07-10', amount: 0.1056 },
  { recordDate: '2026-07-07', paymentDate: '2026-07-17', amount: 0.1847 },
  { recordDate: '2026-07-14', paymentDate: '2026-07-24', amount: 0.1847 },
  { recordDate: '2026-07-21', paymentDate: '2026-07-31', amount: 0.1847 },
  { recordDate: '2026-07-28', paymentDate: '2026-08-07', amount: 0.1847 },
  { recordDate: '2026-08-04', paymentDate: '2026-08-14', amount: 0.1847 },
  { recordDate: '2026-08-11', paymentDate: '2026-08-21', amount: 0.1847 },
  { recordDate: '2026-08-18', paymentDate: '2026-08-28', amount: 0.1847 },
  { recordDate: '2026-08-25', paymentDate: '2026-09-04', amount: 0.1583 },
  { recordDate: '2026-09-01', paymentDate: '2026-09-11', amount: 0.1847 },
  { recordDate: '2026-09-08', paymentDate: '2026-09-18', amount: 0.1847 },
  { recordDate: '2026-09-15', paymentDate: '2026-09-25', amount: 0.1847 },
  { recordDate: '2026-09-22', paymentDate: '2026-10-02', amount: 0.1847 },
  { recordDate: '2026-09-29', paymentDate: '2026-10-09', amount: 0.1847 },
  { recordDate: '2026-10-06', paymentDate: '2026-10-16', amount: 0.1847 },
  { recordDate: '2026-10-13', paymentDate: '2026-10-23', amount: 0.1847 },
  { recordDate: '2026-10-20', paymentDate: '2026-10-30', amount: 0.1847 },
  { recordDate: '2026-10-27', paymentDate: '2026-11-06', amount: 0.1583 },
  { recordDate: '2026-11-03', paymentDate: '2026-11-13', amount: 0.1847 },
  { recordDate: '2026-11-10', paymentDate: '2026-11-20', amount: 0.1847 },
  { recordDate: '2026-11-17', paymentDate: '2026-11-27', amount: 0.1847 },
  { recordDate: '2026-11-24', paymentDate: '2026-12-04', amount: 0.1847 },
  { recordDate: '2026-12-01', paymentDate: '2026-12-11', amount: 0.1847 },
  { recordDate: '2026-12-08', paymentDate: '2026-12-18', amount: 0.1847 },
  { recordDate: '2026-12-18', paymentDate: '2026-12-28', amount: 0.2639 },
  { recordDate: '2026-12-24', paymentDate: '2027-01-04', amount: 0.1583 },
  { recordDate: '2026-12-29', paymentDate: '2027-01-08', amount: 0.1056 },
  { recordDate: '2027-01-05', paymentDate: '2027-01-15', amount: 0.1847 },
  { recordDate: '2027-01-12', paymentDate: '2027-01-22', amount: 0.1847 },
  { recordDate: '2027-01-19', paymentDate: '2027-01-29', amount: 0.1847 },
  { recordDate: '2027-01-26', paymentDate: '2027-02-05', amount: 0.1583 },
  { recordDate: '2027-02-02', paymentDate: '2027-02-12', amount: 0.1847 },
  { recordDate: '2027-02-09', paymentDate: '2027-02-19', amount: 0.1847 },
  { recordDate: '2027-02-16', paymentDate: '2027-02-26', amount: 0.1847 },
  { recordDate: '2027-02-23', paymentDate: '2027-03-05', amount: 0.2375 },
  { recordDate: '2027-03-02', paymentDate: '2027-03-12', amount: 0.1847 },
  { recordDate: '2027-03-09', paymentDate: '2027-03-19', amount: 0.1847 },
  { recordDate: '2027-03-16', paymentDate: '2027-03-26', amount: 0.1847 },
];

// What each issuer discloses as backing its preferred dividend — a cash reserve for
// STRC/SATA, or (for BMNP, which has no equivalent reserve) the ETH staking income that
// funds it directly. Update by hand as each issuer discloses a new figure (Strategy
// monthly-ish, Strive with quarterly earnings/8-Ks, Bitmine with its ETH holdings updates).
export const DIVIDEND_RESERVE = {
  STRC: {
    label: 'USD Reserve',
    display: '$3.64B',
    note: '$13.6M of USD Reserve used for preferred dividends, wk Dec 21-27; $242.6M in MSTR-sale net proceeds funded 2,477,886 STRC buyback shares that same week ($722.5M left of the $5.0B digital credit securities repurchase authorization); USD Cash $1.14B · disclosed Dec 28, 2026 (8-K ATM/BTC/repurchase update)',
    source: 'https://www.sec.gov/Archives/edgar/data/1050446/000119312526509243/mstr-20261228.htm',
  },
  SATA: {
    label: 'Cash & Equivalents',
    display: '$439.2M',
    note: 'Pure cash figure (excludes STRC shares held); up $17.0M from $422.2M · disclosed Dec 28, 2026 (8-K, as of Dec 24, 2026)',
    source: 'https://www.sec.gov/Archives/edgar/data/1920406/000162828026081212/asst-20261228.htm',
  },
  BMNP: {
    label: 'ETH Staking Revenue',
    display: '$211M/yr',
    // Frozen to its own disclosure date on purpose — 5,227,037 staked = 85% of
    // 6,117,059 was true specifically as of Dec 27, 2026, and would go arithmetically
    // inconsistent if the total were swapped for BITMINE_ETH_HOLDINGS' latest figure
    // without also updating the staked amount and % from the same later disclosure.
    // $211M is the current-run-rate figure (NOT the $247M "at scale" max-potential
    // figure the same release also quotes) from 85% actually staked (same 5,227,037
    // ETH as the prior disclosure — only the total holdings and yield moved this week).
    note: 'Staking payouts fuel the dividend — current-rate annualized from 5,227,037 ETH staked (85% of 6,117,059 ETH holdings) via MAVAN, 2.57% 7-day yield · disclosed Dec 28, 2026',
    source: 'https://www.sec.gov/Archives/edgar/data/1829311/000149315226058342/ex99-1.htm',
  },
  CHAD: {
    label: 'Dividend Reserve',
    display: '$1.30/share',
    note: "12 months of projected dividend payments at the original 13% rate, set aside at each closing, per DeFi Development Corp.'s prospectus · disclosed Sep 8, 2026",
    source: 'https://www.sec.gov/Archives/edgar/data/0001805526/000180552626000080/dfdvchadfwp.htm',
  },
  SATS: {
    label: 'Dividend Reserve',
    display: '$22.50/share',
    note: '18 months of dividends ($22.50 a share) set aside at closing on 20 October 2026, per Strive\'s 424B5 prospectus supplement',
    source: 'https://www.sec.gov/Archives/edgar/data/0001920406/000095010326015734/dp255138_424b5.htm',
  },
  MORE: {
    label: 'Dividend Cash Balance',
    display: '£2.55M',
    note: "SWC now discloses this as a separate Dividend Cash Balance (~24 months of dividend payments on outstanding Preferred Shares at the current rate), distinct from its Treasury Cash Balance — still company cash, not a legally ring-fenced dividend fund · disclosed Dec 21, 2026 (Launch of Bitcoin Accumulation Programme RNS)",
    source: 'https://www.investegate.co.uk/announcement/rns/the-smarter-web-company-plc--swc/launch-of-bitcoin-accumulation-programme/9935115',
  },
};

// The USD Reserve is Strategy-wide (it backs dividends on every Strategy preferred and the debt interest),
// so STRK / STRF / STRD / STRE show the same box as STRC. They point at STRC's entry so the daily scan only
// ever has one figure to update.
for (const t of ['STRK', 'STRF', 'STRD', 'STRE']) DIVIDEND_RESERVE[t] = DIVIDEND_RESERVE.STRC;

export const CHART_PERIODS = [
  { label: '1M', value: '1mo' },
  { label: '3M', value: '3mo' },
  { label: '6M', value: '6mo' },
  { label: '1Y', value: '1y' },
  { label: 'All', value: '2y' },
];
