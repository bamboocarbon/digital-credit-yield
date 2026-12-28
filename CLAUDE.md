@AGENTS.md

## DCY Regulatory & News Scan — end-of-run notification
At the end of each scheduled run, after committing any file changes from Steps 6-9
(lib/yieldRateHistory.js, lib/pendingRateChanges.js, lib/constants.js,
data/dividends-*.json) to this session's branch, send a push notification and written
report summarizing what changed, and explicitly ask Robin whether to push those changes
to main so the site goes live. Do not push to main without that explicit go-ahead on
each run — commit and push to the session's own branch, then ask.

## DCY Regulatory & News Scan — Step 0 feed staleness self-heal
The scan-feed GitHub Action (.github/workflows/scan-feed.yml) is a *scheduled* cron job, not something
this session's "git pull" can force to re-run — confirmed 2026-10-15, when both its 13:00 and 13:05 UTC
schedules silently failed to fire (GitHub dropped them; the workflow's Actions history showed zero
schedule-triggered runs, only the two manual workflow_dispatch runs from its 2026-10-14 setup), leaving
data/scan-feed/ a full day stale and missing that morning's SWC bitcoin-purchase RNS entirely.
If, after `git pull`, data/scan-feed/meta.json's `generatedAt` is not from earlier today (UTC) — don't just
flag it and fall back to WebSearch. First try to self-heal: call the GitHub MCP tool
`mcp__github__actions_run_trigger` with `method: 'run_workflow'`, `workflow_id: 'scan-feed.yml'`,
`ref: 'main'` to kick it off directly (this requires the GitHub MCP server/repo access this session
already has for PR work). Wait a short while, `git pull` again, and re-read the feed files. Only fall
back to pure WebSearch for whatever's still missing after that, and say explicitly in the report that
the scheduled feed had to be triggered by hand. The workflow now runs 4 backup schedules across the
13:00-13:08 UTC window instead of 2, which should make full silent drops rarer going forward, but isn't
a substitute for this check.

## DCY Regulatory & News Scan — Buybacks, ALL issuers (ADDED 5 Nov 2026)
This section ADDS to the routine prompt (it does not replace any step). Treat it as a Step 10b, run after Step 10.

- **Materiality (adds to Step 4):** ANY buyback/repurchase is MATERIAL — of a tracked preferred (STRC, STRF, STRK, STRD,
  STRE, SATA, SATS, BMNP, CHAD, MORE) or of an issuer's common stock (MSTR, ASST, BMNR, DFDV, SWC ordinary), including a
  new or enlarged buyback authorisation. Include it in the push notification.
- **Report (adds to Step 5):** every report gets a "Buybacks (last 7 days)" section covering every issuer's preferred(s)
  AND common: security, shares bought, average price, total cost (in the security's own currency — £ for MORE/SWC),
  funding source, remaining authorisation if stated. Write "none found" for an issuer only after searching
  (pair the ticker with the company name + "buyback"/"repurchase", e.g. "Smarter Web Company MORE preferred shares buyback").
- **Website — the /money-flow page draws each preferred's buybacks as red bars below zero and nets them off its total,
  automatically, as soon as a buyback row exists.** Per issuer:
  - **Strategy (STRC/STRF/STRK/STRD/STRE) — AUTOMATIC.** The money-flow cron parses the "Shares Repurchased" table in
    Strategy's weekly 8-K for all five series; capital-stack-counts.json nets them off the share counts. Do not hand-edit;
    report the 8-K figures and flag it if one is missing from the counts file.
  - **MORE — AUTOMATIC for SWC's usual wording.** scripts/capitalCounts.mjs parses each "MORE Preferred Shares Buyback"
    RNS into `data/capital-stack-counts.json` `swc.preferred.buybackLedger`; `swc.preferred.sold` (the pyramid count)
    takes off treasury shares, and the money-flow API draws the ledger as red bars. CHECK it: if a buyback RNS in the feed
    is missing from `buybackLedger`, or the counts file `warnings` mention a MORE buyback, add the week by hand to
    `SEED_MORE_BUYBACKS` in lib/moneyFlowStore.js — `{ week: 'Nov 2', date: '<Monday of the trade date>', value: <£ total
    consideration in millions, 3 dp> }` — and flag it. Never hand-edit capital-stack-counts.json.
  - **SATA, SATS (Strive), BMNP (Bitmine), CHAD (DeFi Dev) — HAND-KEPT.** When the issuer's own 8-K/press release discloses
    a repurchase of that preferred WITH an amount, add a row to `SEED_SATA_BUYBACKS` / `SEED_SATS_BUYBACKS` /
    `SEED_BMNP_BUYBACKS` / `SEED_CHAD_BUYBACKS` in lib/moneyFlowStore.js: `{ week: 'Nov 2', date: '<Monday of the week the
    shares were bought>', value: <$ millions, up to 3 dp> }`, chronological; if that Monday already has a row, update it to
    the week's total. Shares × stated average price is fine; with no price/amount stated, do NOT estimate — flag for Robin.
    Second source needed unless the figure is straight from the filing text in the Step 0 feed. CHAD's stated value is $10.
  - **Common-stock buybacks (MSTR, ASST, BMNR, DFDV, SWC ordinary) — REPORT ONLY**, no file changes (money-flow tracks
    preferred capital).
- Commit `lib/moneyFlowStore.js` changes with the same commit rule as the other steps. Add a one-line report note, e.g.
  "Buybacks: MORE 1,775 sh £0.143M (auto, RNS); SATA/SATS/BMNP/CHAD none; STRC $151.8M (auto, 8-K)."

## AdSense ad units (T10)
GoogleAd component uses placeholder slot strings ("home-banner", "strc-hub", etc.) not numeric AdSense IDs.
Decision pending: either (a) switch to Auto ads and remove the manual <ins> render path, or (b) create real
ad units in the AdSense dashboard post-approval and map slot names to numeric IDs in a constants object.
No code change until decision is made.

## DCY Regulatory & News Scan — Strategy daily dividends (APPROVED 28 Oct 2026)
This section SUPERSEDES the routine prompt's Step 11 items 2-3 ("vote pending / do NOT change…", "$100 × rate ÷ 24",
"quarterly" and the `{ date, amount }`-only file format) for STRC/STRF/STRK/STRD.
Stockholders approved calendar-day dividends (8-K 28 Oct 2026, preliminary results, subject to the amended
certificates being filed). STRC: record dates every calendar day from 1 Nov 2026. STRF/STRK/STRD: from 1 Jan 2027
(quarterly until their 31 Dec 2026 payment; first daily payment expected 4 Jan 2027). STRE is NOT included.
Each daily dividend is paid on the next business day; weekend/holiday record dates are paid together on the Monday/next business day.

- **The site already switches by date** (`lib/constants.js` `DAILY_START` + clock-gated `PAYMENT_FREQUENCY`). Do NOT edit
  `PAYMENT_FREQUENCY`, `DAILY_START`, the hub banner or page copy yourself — report anything that looks wrong.
- **Check the amended STRC certificate was filed + effective (30 Oct – 1 Nov 2026).** Strategy's 15 Oct 8-K says the
  November daily dividends are payable ONLY if the Second A&R STRC certificate of designations is filed and effective by
  12:01am ET on 1 Nov 2026; if so the 31 Oct semi-monthly dividend (payable 15 Nov) is NOT paid. Look for the 8-K
  (Items 3.03/5.03) in the feed. If it is missing or says otherwise by 1 Nov, send an URGENT push notification:
  the site then needs the 31 Oct row ($0.50) restored in `data/dividends-STRC.json` and the November daily rows removed.
  When it is confirmed, say so once in the report.
- **STRC daily rows are hand-kept** in `data/dividends-STRC.json` (the live API no longer merges Yahoo for STRC from
  31 Oct 2026). Format per row: `{ "date": "<RECORD date>", "amount": <declared cents amount>, "payDate": "<payment date>" }`,
  sorted by date, one row per calendar day. **Never strip `payDate`** when overwriting from the API or editing the file.
  Strategy declares each month's table in an 8-K around the 15th of the month before (November's came 15 Oct 2026;
  its "Record Date / Payment Date / Cash Dividend Per Share" table is in the feed's 8-K text). When a new month's
  table appears and its rows are missing from the file, add ALL of them exactly as declared (whole-cent amounts; the
  month should sum to about $100 × rate ÷ 12 — November 2026 sums to exactly $1.00 at 12%). Never interpolate or guess a
  month that has not been declared. This is time-sensitive (payments start on the 2nd of the month and the page shows
  no daily banner without rows): flag it prominently in the push notification and the report, and ask Robin for the
  go-ahead to push to main (same commit rule as the other steps: session branch first, ask before main).
- **STRF/STRK/STRD:** keep adding the quarterly rows (`{ date, amount }`) until the 31 Dec 2026 payment. Expect their
  first daily table in an 8-K around mid-December 2026 (records 1 Jan 2027 onward). Add it in the same
  `{ date (record), amount, payDate }` format, flagged the same way. `data/dividends-STRK|STRF|STRD.json` are hand-kept
  by the site's API route already.

## About page rates are computed — no manual sync
app/about/page.js ("What I Track") reads every ticker's rate from ASSET_RATES, which comes from
lib/yieldRateHistory.js. When the scan adds or changes a rate there, the About page follows by itself
(it revalidates daily). Do NOT hardcode a % in that page. Only the descriptive wording (schedules, dates,
"fixed"/"variable", reserve claims) is hand-written; if a scan finding changes one of those facts, update it too.

## Compare table + SATA hub figures are computed — no manual sync
The "Approx. per payment" row of components/CompareTable.js and the SATA hub's monthly/daily dividend sentence
(components/AssetHub.js) are built by lib/perPayment.js from data/dividends-*.json (daily tickers: mean of the current
month's rows; weekly: median). The SATA hub's "$X a share a month", the SATA meta description and the Capital Structure
panel's SATA reserve date come from ASSET_RATES / DIVIDEND_RESERVE.SATA (the "as of <Mon D, YYYY>" text in its `note` — keep that
format when you update it). So when you add dividend rows, a rate, or a new DIVIDEND_RESERVE.SATA figure, those follow by
themselves. Do NOT hardcode per-share amounts in those places. Hand-written and still yours to check: the SATA reserve
policy wording (18 months; cash and marketable securities; not ring-fenced) and the "What could go wrong" lists on the
BMNP/CHAD/MORE hubs (rates, call prices, reserve months, share counts) — update them if a filing changes one of those facts.

## DCY Regulatory & News Scan — news report (last task of each run)
After all other steps, and before the end-of-run notification, write a news report if the run found
material news. On a run with nothing material, write no report and say so in the written report.

1. Write `data/news-report/latest.json` in the format below.
2. Push it alone to its own branch, leaving the session branch as it was:
   `B=$(git branch --show-current); git fetch origin main && git switch -c claude/news-report-$(date -u +%F) origin/main`,
   add and commit only that file, `git push -u origin HEAD`, then `git switch "$B"`.
   This branch needs no go-ahead (it does not deploy the site) and is never merged into main.
3. The News report GitHub workflow builds the PDF and emails it to Robin for review.

```json
{
  "date": "2026-12-07",
  "stories": [
    { "ticker": "MORE", "top": true, "headline": "Short headline", "body": "Two to four factual sentences.",
      "announced": "2026-12-07", "sourceLabel": "SWC RNS, 7 Dec", "sourceUrl": "https://..." }
  ],
  "holdings": {
    "STRC": { "change": "+500 BTC", "total": "853,000 BTC" },
    "SATA": { "change": "+758.2 BTC", "total": "44,210.2 BTC" },
    "BMNP": { "change": "+8,623 ETH", "total": "6,101,827 ETH" },
    "CHAD": { "change": "+4,918 SOL", "total": "2,633,717 SOL" },
    "MORE": { "change": "-805 BTC", "total": "2,100 BTC" }
  }
}
```

Rules for the report, which is meant for publication:
- **Only news first announced today. Never repeat earlier news from the week.** Each report covers filings and
  announcements published since the previous scan, nothing older. Every story needs `announced` (the date the filing or
  announcement was published): the report date, or the day before for something filed after yesterday's scan. A weekly
  purchase, buyback authorisation or dividend that an earlier report (or the homepage) already covered is NOT news again,
  even if a later filing restates it. Before writing, read what was already reported: `curl -s https://www.digitalcredityield.com/api/news?days=7`
  and the earlier `claude/news-report-*` branches (`git fetch origin 'claude/news-report-*'`, then `git show <branch>:data/news-report/latest.json`).
  Drop any story whose source link is already there. If a restating filing adds one genuinely new fact, report only that fact.
  The pipeline also strips repeats by source link, and the report is not built if `announced` is older than yesterday.
  If nothing new was announced today, write no report. `holdings` is still the latest weekly total for each issuer
  and may repeat; use "No update announced" as `change` when it did not change today.
- Work from the filings and the scan's full findings, not from a shortened summary. Check each of the
  five issuers for purchases or sales before writing; every one needs a `holdings` entry. If an issuer
  announced nothing this week, use "No update announced" as `change`.
- One story per ticker with news. Before it goes in, check every figure against the source linked.
- `top: true` on one story only, and only for a clearly major event. Otherwise leave it off.
- Factual and neutral: no advice, forecasts or hype. Attribute company claims ("The board says").
- British spelling. Keep it to one page where possible: bodies under 60 words each.

## DCY Regulatory & News Scan — Superplanet (SUPA) internal BTC log (ADDED 28 Dec 2026, at Robin's request)
This ADDS to Step 13 — it does not change SUPA's watch-tier status. SUPA still gets no hub page, no
site-visible tracking and no wiring into any constant or component.

- `data/superplanet-holdings.json` is an internal-only log of Superplanet's BTC holdings, read by nobody
  but this routine (and Robin, by opening the file). Each run, after Step 13's SUPA research, append an
  entry: `{ date, event, totalBtc, btcPurchased, avgPrice, source, sourceLabel }` — `totalBtc` only when
  a running total is actually disclosed that week (an 8-K, press release, or Superplanet's own IR graphic
  posted to X/elsewhere); otherwise leave it `null` and just log that week's `btcPurchased`/`avgPrice` from
  the 8-K, same as the other issuers' weekly purchases.
- Superplanet's 8-Ks usually disclose only the week's purchase, not a running total — don't back-calculate
  a total yourself and write it as `totalBtc`; only enter one straight from a source that states it outright.
  If a back-calculated sum would disagree with the next disclosed total, that's expected (a purchase can
  fall outside the 14-day feed window) — note it, don't "correct" the disclosed figure to match your math.
- Commit this file with the same commit rule as Steps 6-9 (session branch, ask before main) — it's a repo
  change like any other, even though it never reaches the live site.
