// Turns the scan feed (data/scan-feed/*.json) into exact share counts for the capital-structure
// pyramids: data/capital-stack-counts.json. Deterministic parsing — no model in the loop.
//   Strive   exact, weekly: Class A/B common + SATA (+ SATS once it appears) from its Monday 8-K table
//   SWC      exact: ordinary shares from each Total Voting Rights RNS; MORE preferred shares from the offer RNS,
//            plus Tennyson's ATM-facility sales from the Thursday RNS (preferred.sold = IPO + ATM sold)
//   Strategy ledger: starts from a hand-entered base (strategy.com, 11 Oct 2026) and applies each weekly 8-K's
//            ATM shares sold and shares repurchased per series. Idempotent (periods already applied are skipped).
//   Bitmine / DeFi Dev: NOT here — their weekly filings carry no share counts (only 10-Q/10-K do), so those
//            stay hand-kept estimates in lib/capitalStacks.js.
// Prices are NOT stored here: market value = counts x live price, computed where the pyramid is rendered.
import { readFile } from 'node:fs/promises';

const num = s => (s === '-' || s == null ? 0 : Number(String(s).replace(/,/g, '')));
const MONTHS = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const isoDate = s => { const m = s.match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); return m ? `${m[3]}-${String(MONTHS[m[1]]).padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };

// Strategy base: strategy.com series pages + ADSO table, read off by hand on 14 Oct 2026 (securities data as of the
// 13 Oct close; MSTR basic shares as of 11 Oct). Notional ($M or €M) / 100 = shares at $100 / €100 stated value.
// STRK = 1,402k MSTR-conversion shares x $1,000 = $1,402M notional -> 14.02M shares.
export const STRATEGY_BASE = {
  asOf: '2026-10-11',
  counts: { STRC: 87_921_000, STRF: 12_840_000, STRK: 14_020_000, STRD: 14_024_000, STRE: 7_750_000, MSTR: 422_199_000 },
  source: 'strategy.com series pages (13 Oct 2026) + ADSO table (11 Oct 2026), entered by hand',
};
const ATM_TICKERS = ['STRF', 'STRC', 'STRK', 'STRD', 'MSTR']; // STRE is Luxembourg-listed: not in the ATM table

// ---- Strategy -------------------------------------------------------------------------------------
export function parseStrategyWeeks(text) {
  const out = [];
  const periods = [...text.matchAll(/During Period ([A-Z][a-z]+ \d{1,2}, \d{4}) to ([A-Z][a-z]+ \d{1,2}, \d{4})/g)];
  const periodAt = pos => { let p = null; for (const m of periods) if (m.index <= pos) p = m; return p; };
  for (const m of text.matchAll(/Shares (Sold|Repurchased)/g)) {
    const p = periodAt(m.index); if (!p) continue;
    const next = text.indexOf('During Period', m.index + 10);
    const sect = text.slice(m.index, next === -1 ? m.index + 1800 : Math.min(next, m.index + 1800));
    const rows = {};
    for (const t of ATM_TICKERS) {
      const r = sect.match(new RegExp(`\\b${t} Stock(?: \\(\\d\\))?\\s+([\\d,]+|-)\\s+\\$`));
      if (r) rows[t] = num(r[1]);
    }
    if (Object.keys(rows).length) out.push({ kind: m[1] === 'Sold' ? 'sold' : 'repurchased', periodStart: isoDate(p[1]), periodEnd: isoDate(p[2]), rows });
  }
  // The same period can appear in several tables (and 8-Ks repeat prior weeks) — de-duplicate.
  const seen = new Set();
  return out.filter(w => { const k = `${w.kind}|${w.periodEnd}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

export function updateStrategy(prev, secFeed) {
  const led = prev?.strategy?.ledger ?? { counts: { ...STRATEGY_BASE.counts }, appliedThrough: STRATEGY_BASE.asOf, applied: [] };
  const weeks = [];
  for (const f of secFeed?.MSTR?.filings ?? []) if (f.form === '8-K') for (const d of f.docs ?? []) weeks.push(...parseStrategyWeeks(d.text).map(w => ({ ...w, url: d.url })));
  weeks.sort((a, b) => a.periodEnd.localeCompare(b.periodEnd));
  const done = new Set(led.applied);
  const warnings = [];
  for (const w of weeks) {
    const key = `${w.kind}|${w.periodEnd}`;
    if (w.periodEnd <= STRATEGY_BASE.asOf || done.has(key)) continue;
    const sign = w.kind === 'sold' ? 1 : -1;
    for (const [t, n] of Object.entries(w.rows)) led.counts[t] += sign * n;
    led.applied.push(key);
    if (w.periodEnd > led.appliedThrough) led.appliedThrough = w.periodEnd;
  }
  if (!weeks.length) warnings.push('No Strategy ATM tables found in the feed window.');
  return { ledger: led, asOf: led.appliedThrough, counts: led.counts, base: STRATEGY_BASE, warnings };
}

// ---- Strive ---------------------------------------------------------------------------------------
export function parseStrive(secFeed) {
  const filings = [...(secFeed?.ASST?.filings ?? [])].filter(f => f.form === '8-K').sort((a, b) => b.date.localeCompare(a.date));
  for (const f of filings) for (const d of f.docs ?? []) {
    const t = d.text;
    if (!/Shares outstanding/.test(t) || !/SATA Stock/.test(t)) continue;
    const asOf = t.match(/As of ([A-Z][a-z]+ \d{1,2}, \d{4}) As of ([A-Z][a-z]+ \d{1,2}, \d{4})/);
    const cur = re => { const m = t.match(re); return m ? num(m[2]) : null; };
    // Accept '-' for either column (the week a series first appears, its prior-week count is '-', e.g. SATS
    // before it priced) — mirrors the '|-' allowance already used for Strategy's ATM table below.
    const row = label => cur(new RegExp(`${label}\\s+(?:\\(\\d\\)\\s*)?([\\d,]+|[-—–])\\s+([\\d,]+|[-—–])`));
    return {
      asOf: asOf ? isoDate(asOf[2]) : null,
      classA: row('Class A common stock'),
      classB: row('Class B common stock'),
      commonEffective: row('Effective Common Shares Outstanding'),
      SATA: row('SATA Stock'),
      SATS: /SATS Stock/.test(t) ? row('SATS Stock') : null,
      bitcoinHeld: row('Bitcoin held'),
      source: d.url, filed: f.date,
    };
  }
  return null;
}

// ---- Smarter Web ----------------------------------------------------------------------------------
// MORE preferred: 111,112 IPO shares were sold to investors; a further 100,000 were issued into the Tennyson ATM
// facility and only count as "sold" (market value on the pyramid) once Tennyson sells them. The company announces
// those sales each Thursday from 22 Oct 2026. Several formats are understood, balance first because it is absolute:
//   1. "... the balance of Preferred Shares issued into the Preferred Shares ATM Facility which have not yet been
//      sold is N"  (mirrors its ordinary-share Subscription Agreement RNS)  -> sold via ATM = facility - N
//   1b. "... Preferred Shares ATM Facility and remaining unsold: N" (the structured "X and Y ATM Update" bullet
//      format seen from 22 Oct 2026) -> same as #1, sold via ATM = facility - N
//   2. "N Preferred Shares have been sold ..." (prose, number before the phrase)
//   2b. "Preferred Shares sold: N" (the same bullet format's own line, number after the label)
//   -> either #2 form is added to a ledger in the counts file; each RNS applied once. Gross proceeds for that
//      entry are taken from "Average sale price per Preferred Share: £P" x N when given (the bullet format states
//      net proceeds, not gross, and the RNS's overall "gross proceeds" line covers Ordinary + Preferred combined,
//      so neither is safe to use directly once a dedicated Preferred breakdown exists).
// An RNS after admission that mentions preferred-share sales but matches none of these is reported as a warning
// so a human looks at it rather than the count silently going stale.
const ADMISSION = '2026-10-14';
const gbp = (amount, unit) => { const v = num(amount); return /^m/i.test(unit ?? '') ? v * 1e6 : v; };
// Ledger entries are { key, date, shares, proceeds } — `proceeds` is the gross £ stated in the RNS (null if not
// stated). The money-flow page turns each entry into a weekly MORE bar (lib/moneyFlowStore.js moreAtmRows).
export function parsePreferredAtmSales(items, atmFacility, prevLedger) {
  const entries = [...(prevLedger?.entries ?? [])];
  const warnings = [];
  let balanceSold = null;
  const sorted = [...items].sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')));
  for (const it of sorted) {
    if (it.date <= ADMISSION) continue;
    const t = (it.text ?? '').replace(/\s+/g, ' ');
    if (!/Preferred Shares?[^.]{0,200}\b(sold|sale|sales)\b|\b(sold|sales?)\b[^.]{0,200}Preferred Shares/i.test(t)) continue;
    const key = `${it.date}|${(it.headline ?? '').slice(0, 60)}`;
    const bal = t.match(/balance of (?:the )?Preferred Shares[^.]{0,200}?(?:have|has) not (?:yet )?been sold (?:is|was|of) ([\d,]+)/i);
    const remaining = t.match(/Preferred Shares? ATM Facility and remaining unsold:?\s*([\d,]+)/i);
    if (bal && atmFacility) balanceSold = Math.max(0, atmFacility - num(bal[1]));
    else if (remaining && atmFacility) balanceSold = Math.max(0, atmFacility - num(remaining[1]));
    const soldA = t.match(/([\d,]{1,}) Preferred Shares (?:have|has) been sold/i);
    const soldB = t.match(/Preferred Shares sold:?\s*([\d,]+)/i);
    const sold = soldA ?? soldB;
    const avgPrice = t.match(/Average sale price per Preferred Share:?\s*£\s?([\d,]+(?:\.\d+)?)/i);
    const pro = t.match(/gross proceeds[^£.]{0,80}£\s?([\d,]+(?:\.\d+)?)\s?(million|m\b)?/i);
    let proceeds = null;
    if (sold && avgPrice) proceeds = Math.round(num(sold[1]) * num(avgPrice[1]));
    else if (pro && !remaining && !soldB) proceeds = Math.round(gbp(pro[1], pro[2])); // only trust the combined "gross proceeds" line when there's no dedicated Preferred-only breakdown to confuse it with
    if (sold && !entries.some(e => e.key === key)) entries.push({ key, date: it.date, shares: num(sold[1]), proceeds });
    else if (!sold && !bal && !remaining && /Preferred Shares ATM Facility/i.test(t) && /\bsold\b/i.test(t) && !/will be announced|will announce|each Thursday/i.test(t)) warnings.push(`SWC RNS ${key}: mentions preferred-share ATM sales but matched no known format — check MORE sold count by hand.`);
  }
  const sum = () => entries.reduce((n, e) => n + e.shares, 0);
  // Absolute balance wins over the running sum: if sales were missed or restated, book the difference as an
  // entry (no proceeds known) on the date of the latest balance RNS so the weekly money-flow bar isn't lost.
  if (balanceSold != null && balanceSold !== sum()) {
    const last = sorted.filter(it => /balance of (?:the )?Preferred Shares|Preferred Shares? ATM Facility and remaining unsold/i.test((it.text ?? '').replace(/\s+/g, ' '))).pop();
    const diff = balanceSold - sum();
    if (diff > 0 && last) entries.push({ key: `${last.date}|balance`, date: last.date, shares: diff, proceeds: null });
  }
  const atmSold = Math.min(balanceSold != null ? balanceSold : sum(), atmFacility ?? Infinity);
  return { atmSold, ledger: { entries: entries.slice(-200) }, warnings };
}

// MORE buybacks: SWC buys MORE back into treasury (from 3 Nov 2026, under its 28 Sep 2026 GM authority) and announces
// each purchase in a "MORE Preferred Shares Buyback" RNS: "on 3 November 2026, it purchased 1,775 of its MORE Preferred
// Shares ... at a price of £80.354 per Preferred Share. The aggregate total consideration was £142,985 ... excluding
// the 1,775 Preferred Shares held in treasury". Each RNS is applied once to a ledger ({ key, date, tradeDate, shares,
// price, consideration }); treasury shares are no longer held by investors, so they come off `sold` (the pyramid
// count), and the money-flow page draws each week's consideration as a red bar below zero (moreBuybackRows).
//
// SWC can also sell shares back OUT of treasury — e.g. "Bitcoin Purchase and MORE Treasury Shares Update", 11 Dec
// 2026: "the Company sold 250 MORE preferred shares ... from treasury at a price of £86.50 per Preferred Share ...
// Following the sale, 106,347 of the 211,112 Preferred Shares in issue are entitled to receive the dividend ... 4,790
// Preferred Shares are held in treasury" (down from 5,040). These resales are booked as entries with NEGATIVE shares
// in the same ledger, so `repurchased` (treasury) and `sold` net back correctly — but with `consideration: null`
// always, regardless of what the RNS states, so moreBuybackRows (which only reads positive consideration) never
// treats a resale as buyback spend; its £ impact belongs on the capital-raised side (SEED_MORE_WEEKLY in
// lib/moneyFlowStore.js), which the scan adds by hand, since it's a sale, not a purchase.
//
// A buyback/resale RNS that matches no known wording, or a stated treasury total that disagrees with the ledger, is warned.
const DMY = s => { const m = s?.match(/(\d{1,2}) ([A-Z][a-z]+) (\d{4})/); return m && MONTHS[m[2]] ? `${m[3]}-${String(MONTHS[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
export function parsePreferredBuybacks(items, prevLedger) {
  const entries = [...(prevLedger?.entries ?? [])];
  const warnings = [];
  let treasury = null;
  const sorted = [...items].sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')));
  for (const it of sorted) {
    if (it.date <= ADMISSION) continue;
    const t = (it.text ?? '').replace(/\s+/g, ' ');
    const isResale = /\bsold\b [\d,]+ (?:of its )?(?:MORE )?[Pp]referred [Ss]hares?[^.]{0,120}from treasury/i.test(t);
    const isBuyback = !isResale && (/Preferred Shares? (?:Buy ?back|Repurchase)/i.test(it.headline ?? '') ||
      /(?:purchased|bought back|repurchased) [\d,]+ (?:of its )?(?:MORE )?Preferred Shares/i.test(t));
    if (!isBuyback && !isResale) continue;
    const key = `${it.date}|${(it.headline ?? '').slice(0, 60)}`;
    const held = t.match(/([\d,]+) Preferred Shares (?:are |now )?held in treasury/i);
    if (held) treasury = num(held[1]);
    if (entries.some(e => e.key === key)) continue;
    if (isResale) {
      const sold = t.match(/\bsold\b ([\d,]+) (?:of its )?(?:MORE )?[Pp]referred [Ss]hares?[^.]{0,120}from treasury/i);
      if (!sold) { warnings.push(`SWC RNS ${key}: looks like a MORE treasury resale but matched no known wording — check MORE treasury shares by hand.`); continue; }
      const shares = num(sold[1]);
      const price = t.match(/(?:at a |average )?price of £\s?([\d,]+(?:\.\d+)?) per (?:MORE )?Preferred Share/i);
      entries.push({ key, date: it.date, tradeDate: it.date, shares: -shares, price: price ? num(price[1]) : null, consideration: null, resale: true });
      continue;
    }
    const bought = t.match(/(?:on (\d{1,2} [A-Z][a-z]+ \d{4}),? )?(?:it |the Company )?(?:purchased|bought back|repurchased) ([\d,]+) (?:of its )?(?:MORE )?Preferred Shares/i);
    if (!bought) { warnings.push(`SWC RNS ${key}: looks like a MORE buyback but matched no known wording — check MORE treasury shares by hand.`); continue; }
    const shares = num(bought[2]);
    const price = t.match(/(?:average )?price of £\s?([\d,]+(?:\.\d+)?) per (?:MORE )?Preferred Share/i);
    const cons = t.match(/(?:aggregate )?(?:total )?consideration (?:was|of|paid was) £\s?([\d,]+(?:\.\d+)?)\s?(million|m\b)?/i);
    const consideration = cons ? Math.round(gbp(cons[1], cons[2])) : price ? Math.round(shares * num(price[1])) : null;
    if (consideration == null) warnings.push(`SWC RNS ${key}: MORE buyback of ${shares} shares has no £ amount — money-flow bar needs a hand entry (SEED_MORE_BUYBACKS).`);
    entries.push({ key, date: it.date, tradeDate: DMY(bought[1]) ?? it.date, shares, price: price ? num(price[1]) : null, consideration });
  }
  const repurchased = entries.reduce((n, e) => n + e.shares, 0);
  if (treasury != null && treasury !== repurchased) warnings.push(`MORE treasury shares stated as ${treasury} but the buyback ledger sums to ${repurchased} — check by hand (shares may have been cancelled, or an RNS missed).`);
  return { repurchased, treasury, ledger: { entries: entries.slice(-200) }, warnings };
}

export function parseSwc(swcFeed, prev) {
  const items = [...(swcFeed?.items ?? [])].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  let ord = null, pref = null;
  for (const it of items) {
    const t = it.text ?? '';
    if (!ord) {
      const m = t.match(/(?:it has|will consist of) ([\d,]{9,}) [Oo]rdinary [Ss]hares/);
      if (m) ord = { shares: num(m[1]), asOf: it.date, source: it.url, headline: it.headline };
    }
    if (!pref) {
      const m = t.match(/admission of the ([\d,]+) Preferred Shares \(being the ([\d,]+) Preferred Shares issued pursuant to the IPO and the ([\d,]+) Preferred Shares issued into the Preferred Shares ATM Facility/);
      if (m) pref = { issued: num(m[1]), ipo: num(m[2]), atmFacility: num(m[3]), asOf: it.date, source: it.url, headline: it.headline,
        note: 'ATM-facility shares are issued to Tennyson to sell into the market; they exist but may not be sold yet.' };
    }
  }
  pref = pref ?? prev?.swc?.preferred ?? null;
  const warnings = [];
  if (pref) {
    const atm = parsePreferredAtmSales(swcFeed?.items ?? [], pref.atmFacility, prev?.swc?.preferred?.atmSalesLedger);
    warnings.push(...atm.warnings);
    const bb = parsePreferredBuybacks(swcFeed?.items ?? [], prev?.swc?.preferred?.buybackLedger);
    warnings.push(...bb.warnings);
    // `sold` = shares held by investors (IPO + ATM sold so far, less shares bought back into treasury): what the
    // pyramid prices, like Strategy's counts.
    pref = { ...pref, atmSold: atm.atmSold, repurchased: bb.repurchased, sold: pref.ipo + atm.atmSold - bb.repurchased, atmSalesLedger: atm.ledger, buybackLedger: bb.ledger };
  }
  return { ordinary: ord, preferred: pref, warnings };
}

export async function buildCounts({ sec, swc, prevPath }) {
  let prev = null;
  try { prev = JSON.parse(await readFile(prevPath, 'utf8')); } catch {}
  const warnings = [];
  const strategy = updateStrategy(prev, sec); warnings.push(...strategy.warnings); delete strategy.warnings;
  const strive = parseStrive(sec) ?? prev?.strive ?? null; if (!parseStrive(sec)) warnings.push('No Strive share table in the feed window; kept previous.');
  const sw = parseSwc(swc, prev); warnings.push(...sw.warnings);
  return {
    generatedAt: new Date().toISOString(),
    strategy,
    strive,
    swc: { ordinary: sw.ordinary ?? prev?.swc?.ordinary ?? null, preferred: sw.preferred ?? prev?.swc?.preferred ?? null },
    notes: ['Prices are not stored here; multiply by the live price at render time.', 'Bitmine and DeFi Dev share counts are not parseable from weekly filings — see lib/capitalStacks.js.'],
    warnings,
  };
}
