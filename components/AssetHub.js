import Link from 'next/link';
import { ASSET_RATES, DIVIDEND_RESERVE, STRIVE_BTC_HOLDINGS, STRATEGY_BTC_HOLDINGS, BITMINE_ETH_HOLDINGS, DFDV_SOL_HOLDINGS, SMARTER_WEB_BTC_HOLDINGS } from '@/lib/constants';
import { monthSummary, previousMonthSummary } from '@/lib/perPayment';
import { PENDING_RATE_CHANGES } from '@/lib/pendingRateChanges';
import SubNav from '@/components/SubNav';
import AssetHubLive from '@/components/AssetHubLive';
import IssuerCards from '@/components/IssuerCards';
import CapitalStructure from '@/components/CapitalStructure';

function PendingRateNote({ ticker }) {
  const pending = PENDING_RATE_CHANGES[ticker];
  if (!pending) return null;
  const effectiveDate = new Date(pending.effectiveFrom + 'T00:00:00Z')
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="text-sm mb-4 px-4 py-2.5 rounded-lg" style={{ background: 'var(--accent-gold-dim, rgba(212,175,55,0.1))', border: '1px solid var(--accent-gold)', color: 'var(--text)' }}>
      Rate rising to <strong>{pending.newRate.toFixed(2)}%</strong> from {effectiveDate} (announced {new Date(pending.announcedDate + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}).{' '}
      {pending.source && <a href={pending.source} target="_blank" rel="noopener noreferrer" className="underline">Source</a>}
    </div>
  );
}

// Strategy's daily dividends for STRC, STRF, STRK and STRD (8-K 5 Oct 2026 / DEFA14A; stockholders
// approved at the 28 Oct 2026 special meeting; amended certificates filed with Delaware 29 Oct per the 29 Oct 8-K,
// effective 1 Nov 2026 for STRC and 1 Jan 2027 for STRF/STRK/STRD). STRE is not part of it.
// STRC went live 1 Nov 2026 (entry removed). TODO when STRF/STRK/STRD go live (1 Jan 2027): change that ticker's
// PAYMENT_FREQUENCY + dividend files, then drop its entry here.
const DAILY_APPROVED = {
  STRF: 'STRF stays quarterly until daily dividends take effect on 1 January 2027, with the first daily payment expected on 4 January 2027.',
  STRK: 'STRK stays quarterly until daily dividends take effect on 1 January 2027, with the first daily payment expected on 4 January 2027.',
  STRD: 'STRD stays quarterly until daily dividends take effect on 1 January 2027, with the first daily payment expected on 4 January 2027.',
};

function DailyProposalNote({ ticker }) {
  const when = DAILY_APPROVED[ticker];
  if (!when) return null;
  return (
    <div className="text-sm mb-4 px-4 py-2.5 rounded-lg" style={{ background: 'var(--accent-gold-dim, rgba(212,175,55,0.1))', border: '1px solid var(--accent-gold)', color: 'var(--text)' }}>
      <strong>Approved:</strong> Strategy&apos;s stockholders voted on 28 October 2026 to pay {ticker}&apos;s dividend every calendar day, with the same rate and annual total. The amended certificate of designations was filed with Delaware on 29 October. {when}{' '}
      <Link href="/blog/strc-365-day-calendar-dividends-proposal" prefetch={false} className="underline">Read more</Link>
    </div>
  );
}

const TOOLS = {
  STRC: [
    {
      href: '/chart?stock=strc',
      label: 'Live Price Chart',
      description: 'Track the STRC market price in real time against its $100 par value. As the price moves, the effective yield changes — use the chart to spot when STRC is trading at a premium or discount and understand what that means for your entry yield.',
    },
    {
      href: '/projector?stock=strc',
      label: 'Growth Projector',
      description: 'Enter an investment amount and time horizon to model your projected income and portfolio growth from holding STRC. Adjust the reinvestment rate to see the compounding effect, and compare returns against US Treasuries and bank savings side by side.',
    },
    {
      href: '/vs-treasuries?stock=strc',
      label: 'vs Treasuries',
      description: "Compare the income from STRC's dividend against US Treasuries and bank savings over any time period. Enter your investment amount and the tool shows the difference in dollar terms.",
    },
    {
      href: '/dividends?stock=strc',
      label: 'Dividend History',
      description: 'A complete record of every STRC dividend payment — per-share amount, payment date, and record date. Enter your holding size to calculate exactly how much you received or will receive from each distribution.',
    },
  ],
  SATA: [
    {
      href: '/chart?stock=sata',
      label: 'Live Price Chart',
      description: 'Track the SATA market price in real time against its $100 par value. As the price moves, the effective yield changes — use the chart to spot when SATA is trading at a premium or discount and understand what that means for your entry yield.',
    },
    {
      href: '/projector?stock=sata',
      label: 'Growth Projector',
      description: 'Enter an investment amount and time horizon to model your projected income and portfolio growth from holding SATA. Adjust the reinvestment rate to see the compounding effect, and compare returns against US Treasuries and bank savings side by side.',
    },
    {
      href: '/vs-treasuries?stock=sata',
      label: 'vs Treasuries',
      description: "Compare the income from SATA's dividend against US Treasuries and bank savings over any time period. Enter your investment amount and the tool shows the difference in dollar terms.",
    },
    {
      href: '/dividends?stock=sata',
      label: 'Dividend History',
      description: 'A complete record of every SATA dividend payment — per-share amount, payment date, and record date. Enter your holding size to calculate exactly how much you received or will receive from each distribution.',
    },
  ],
  BMNP: [
    {
      href: '/chart?stock=bmnp',
      label: 'Live Price Chart',
      description: 'Track the BMNP market price in real time against its $100 par value. As the price moves, the effective yield changes — use the chart to spot when BMNP is trading at a premium or discount and understand what that means for your entry yield.',
    },
    {
      href: '/projector?stock=bmnp',
      label: 'Growth Projector',
      description: 'Enter an investment amount and time horizon to model your projected income and portfolio growth from holding BMNP. Adjust the reinvestment rate to see the compounding effect of weekly dividends, and compare returns against US Treasuries and bank savings.',
    },
    {
      href: '/vs-treasuries?stock=bmnp',
      label: 'vs Treasuries',
      description: "Compare the income from BMNP's dividend against US Treasuries and bank savings over any time period. Enter your investment amount and the tool shows the difference in dollar terms.",
    },
    {
      href: '/dividends?stock=bmnp',
      label: 'Dividend History',
      description: 'A complete record of every BMNP dividend payment — per-share amount, payment date, and record date. Enter your holding size to calculate exactly how much you received or will receive from each weekly distribution.',
    },
  ],
  CHAD: [
    {
      href: '/chart?stock=chad',
      label: 'Live Price Chart',
      description: 'Track the CHAD market price in real time against its $10 stated value. As the price moves, the effective yield changes — use the chart to spot when CHAD is trading at a premium or discount and understand what that means for your entry yield.',
    },
    {
      href: '/projector?stock=chad',
      label: 'Growth Projector',
      description: 'Enter an investment amount and time horizon to model your projected income and portfolio growth from holding CHAD. Adjust the reinvestment rate to see the compounding effect of daily dividends, and compare returns against US Treasuries and bank savings.',
    },
    {
      href: '/vs-treasuries?stock=chad',
      label: 'vs Treasuries',
      description: "Compare the income from CHAD's dividend against US Treasuries and bank savings over any time period. Enter your investment amount and the tool shows the difference in dollar terms.",
    },
    {
      href: '/dividends?stock=chad',
      label: 'Dividend History',
      description: 'A complete record of every CHAD dividend payment — per-share amount, payment date, and record date. Enter your holding size to calculate exactly how much you received or will receive from each daily distribution.',
    },
  ],
  MORE: [
    {
      href: '/chart?stock=more',
      label: 'Live Price Chart',
      description: 'Track the MORE market price in pounds against its £100 reference value. As the price moves, the effective yield changes — use the chart to spot when MORE is trading at a premium or discount and understand what that means for your entry yield.',
    },
    {
      href: '/projector?stock=more',
      label: 'Growth Projector',
      description: 'Enter an investment amount and time horizon to model your projected income and portfolio growth from holding MORE. Adjust the reinvestment rate to see the compounding effect of weekly dividends, and compare returns against UK gilts and bank savings.',
    },
    {
      href: '/vs-treasuries?stock=more',
      label: 'vs Gilts',
      description: "Compare the income from MORE's dividend against UK gilts and bank savings over any time period. Enter your investment amount and the tool shows the difference in pound terms.",
    },
    {
      href: '/dividends?stock=more',
      label: 'Dividend History',
      description: 'A complete record of every MORE dividend payment — per-share amount, payment date, and record date. Enter your holding size to calculate exactly how much you received or will receive from each weekly distribution.',
    },
  ],
};

// SATA's daily amount changes with the number of payment days in the month, so the text is built from
// data/dividends-SATA.json (kept current by the daily scan) rather than typed.
function sataMonthText() {
  const cur = monthSummary('SATA'); const prev = previousMonthSummary('SATA');
  if (!cur) return '';
  const d4 = n => n.toFixed(4);
  const now = `$${d4(cur.mean)} a share in ${cur.month} (${cur.days} payment days)`;
  return prev ? `${now}, against $${d4(prev.mean)} in ${prev.month} (${prev.days} days).` : `${now}.`;
}

const DESCRIPTIONS = {
  STRC: (
    <div className="space-y-3">
      <p>STRC is Strategy&apos;s perpetual preferred stock, listed on the Nasdaq. It pays a {ASSET_RATES.STRC.toFixed(2)}% annual dividend in cash, and since 1 November 2026 it has paid every calendar day (about $0.033 per share a day, declared in whole cents). Until October 2026 it paid twice a month (~$0.50 per share). Strategy publishes a four-band framework tying the rate to STRC&apos;s five-day VWAP against $100 par, but since the rate rose to 12.00% in July 2026 management has said each month it will recommend holding the rate flat there until STRC shows sustained, healthy trading near par — a discretionary override of what the published bands would otherwise trigger, confirmed again in Strategy&apos;s own filings through at least August 2026. The rate rise and the ring-fenced <strong>USD Reserve</strong> shown below both came out of the same June 2026 <Link href="/blog/strategy-transforms" style={{ color: 'var(--accent-gold)' }}>Digital Credit Capital Framework</Link> announcement, after STRC&apos;s price fell well below par. Semi-monthly payments were approved by shareholders on 8 June 2026 (first payment 15 July 2026), and daily payments on 28 October 2026 (effective 1 November 2026). STRC is available on most major brokerage platforms.</p>
      <p>As preferred stock, STRC sits below debt but above common equity in Strategy&apos;s capital structure. In the event of liquidation, preferred stockholders are paid before common shareholders, giving STRC a degree of protection that pure equity does not offer. Strategy&apos;s holdings of over {STRATEGY_BTC_HOLDINGS} Bitcoin provide a substantial asset base underpinning the instrument.</p>
      <p>Strategy (formerly MicroStrategy) is a Nasdaq-listed business intelligence and Bitcoin treasury company, founded in 1989. Under executive chairman Michael Saylor — one of the world&apos;s most prominent Bitcoin advocates — Strategy has made Bitcoin accumulation central to its corporate model, positioning itself as the world&apos;s largest corporate holder of Bitcoin.</p>
      <p>The one number I watch on STRC is how close it&apos;s trading to $100 — buy near or below par and the effective yield works in your favour; pay a premium and your real yield comes in under the headline rate. Worth knowing: the published VWAP bands aren&apos;t currently driving the rate month to month — management is holding it flat by choice while the price recovers, so don&apos;t assume the next print automatically follows the band table.</p>
      <p className="font-semibold pt-1">What could go wrong</p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Bitcoin and MSTR concentration.</strong> Strategy holds {STRATEGY_BTC_HOLDINGS} BTC and raises money by selling MSTR stock and other securities. A long Bitcoin bear market would shrink the assets and make that fundraising more expensive at the same moment.</li>
        <li><strong>The rate is a management choice.</strong> The published VWAP bands aren&apos;t what sets the rate at the moment. Management has held it flat at 12.00% by choice every month since July 2026, so the next change could go either way and doesn&apos;t have to follow the table.</li>
        <li><strong>The price can sit below par for a long time.</strong> STRC aims for $100 but there is no peg. The June 2026 framework was announced after the price fell well below par, and a buyer below par earns more than the headline rate only while the dividend keeps being paid.</li>
        <li><strong>The USD Reserve is ring-fenced, but it can be spent.</strong> It is meant for preferred dividends and debt interest, and any other use needs a board vote. It is also being drawn down to pay dividends and topped up from share sales, so its size ({DIVIDEND_RESERVE.STRC.display}) moves with how much Strategy can raise.</li>
        <li><strong>Debt and STRF rank ahead of you.</strong> In a liquidation STRC is paid after Strategy&apos;s debt and after STRF, which is more senior.</li>
        <li><strong>Payments have changed shape twice.</strong> STRC moved from monthly to semi-monthly (first payment 15 July 2026) and then to every calendar day from 1 November 2026, both approved by shareholders. It is a young instrument whose terms are still being adjusted.</li>
      </ul>
      <a href="https://www.strategy.com" target="_blank" rel="noopener noreferrer"
        className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
        Visit Strategy.com
      </a>
    </div>
  ),
  SATA: (
    <div className="space-y-3">
      <p>SATA is Strive&apos;s perpetual preferred equity instrument, listed on the Nasdaq. It pays a {ASSET_RATES.SATA.toFixed(2)}% annual dividend in cash on every business day, if declared, which comes to about ${(ASSET_RATES.SATA * 100 / 12).toFixed(2)} a share a month. The daily amount moves with the number of payment days: {sataMonthText()} Strive adjusts the rate with the aim of holding the price in a $99–$101 range. SATA is available on most major brokerage platforms.</p>
      <p>As preferred equity, SATA sits below debt but above common equity in Strive&apos;s capital structure. In the event of liquidation, preferred stockholders are paid before common shareholders, giving SATA a meaningful layer of protection relative to pure equity. Strive holds over {STRIVE_BTC_HOLDINGS} Bitcoin, and it keeps a dividend reserve sized at 18 months of SATA dividends (raised from 12 months in March 2026, according to its Q3 10-Q). Its latest disclosed cash and equivalents are {DIVIDEND_RESERVE.SATA.display}. The 10-Q says the reserve is held in cash and marketable securities with no lien or contractual restriction on it, so Strive&apos;s creditors could in principle reach it. In March Strive described six of the 18 months as held in STRC, whose price moves.</p>
      <p>Strive is a Nasdaq-listed financial services and Bitcoin treasury company, founded in 2022 by Vivek Ramaswamy. It positions itself as a Bitcoin-first asset manager focused on financial returns rather than ESG objectives, and has made Bitcoin a cornerstone of both its treasury strategy and its financial product offering.</p>
      <p>What I find reassuring about SATA is that cash buffer: the near-term dividend isn&apos;t riding directly on the Bitcoin price. What I&apos;d keep an eye on is that the reserve isn&apos;t ring-fenced, and that the rate is set at the board&apos;s discretion rather than by a published formula.</p>
      <p className="font-semibold pt-1">Common questions about SATA</p>
      <p><strong>Is SATA an ETF?</strong> No. SATA is a single preferred stock issued by one company, Strive, Inc. An ETF is a fund that holds a basket of securities and trades close to the value of what it holds; SATA holds nothing on your behalf. You own a claim on Strive&apos;s equity that ranks ahead of its common stock and pays a dividend when the board declares it. The Bitcoin on Strive&apos;s balance sheet backs the company, not your shares directly, and there is no right to redeem at net asset value. The confusion is understandable: Strive also runs an asset-management business, and because it adjusts SATA&apos;s rate to try to hold the price near $100, SATA can trade a little like a fund.</p>
      <p><strong>Is SATA the same as ASST?</strong> No. ASST is Strive&apos;s common stock; SATA is the preferred. SATA holders are paid before ASST holders and earn a stated rate, but they don&apos;t share in the upside from a rising Bitcoin price the way common shareholders do. <Link href="/blog/how-sata-works" style={{ color: 'var(--accent-gold)' }}>How SATA works</Link> goes through the structure.</p>
      <p><strong>How is SATA different from STRC?</strong> Both are perpetual preferreds that pay daily, but they come from different companies and set their rates differently. SATA is Strive&apos;s, pays {ASSET_RATES.SATA.toFixed(2)}% and has its rate set at the board&apos;s discretion with a $99–$101 target range. STRC is Strategy&apos;s, pays {ASSET_RATES.STRC.toFixed(2)}% and has a published rate framework that management is currently overriding. My <Link href="/blog/strc-vs-sata" style={{ color: 'var(--accent-gold)' }}>STRC vs SATA comparison</Link> sets them side by side.</p>
      <p className="font-semibold pt-1">What could go wrong</p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>One volatile asset.</strong> Strive holds {STRIVE_BTC_HOLDINGS} Bitcoin, so the company&apos;s value, and its ability to keep raising money, depends heavily on the Bitcoin price.</li>
        <li><strong>The reserve isn&apos;t ring-fenced.</strong> It covers about 18 months of dividends, but Strive&apos;s Q3 10-Q says it is cash and marketable securities with no lien or contractual restriction, and the figure moves from week to week. If it ran low, dividends would depend on new raises or on selling assets.</li>
        <li><strong>The rate is the board&apos;s call.</strong> SATA has no published formula. Strive adjusts the rate to try to hold the price in a $99–$101 range, but that is an aim, not a guarantee, and a lower rate is possible as well as a higher one.</li>
        <li><strong>More preferred can be issued.</strong> SATS now ranks below SATA, and Strive funds growth by issuing more preferred and common equity, which spreads the same assets across more securities. It has said it does not intend to issue new SATA below $100 through its at-the-market programme.</li>
        <li><strong>No maturity.</strong> SATA has no redemption date. Your exit is selling at whatever the market pays, and a daily payer with a narrow price band can still gap down in a hard Bitcoin sell-off.</li>
        <li><strong>A short history.</strong> SATA has paid daily only since 16 June 2026, so it has a short record as a daily payer.</li>
      </ul>
      <a href="https://strive.com" target="_blank" rel="noopener noreferrer"
        className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
        Visit Strive.com
      </a>
    </div>
  ),
  BMNP: (
    <div className="space-y-3">
      <p>BMNP is Bitmine Immersion Technologies&apos; Series A Perpetual Preferred Stock, listed on the NYSE in June 2026. It pays a 9.50% annual dividend distributed weekly in cash — an unusually frequent schedule for a listed preferred. Dividends are cumulative: any unpaid amount accumulates and must be settled before common dividends can be declared.</p>
      <p>As preferred stock, BMNP sits above common equity in Bitmine&apos;s capital structure. The instrument includes call provisions allowing the company to redeem shares at 110% of the $100 par value in the first 18 months, stepping down to 105% between 18 months and 3 years, then at par thereafter. These premiums are designed to compensate holders for early redemption risk. Unpaid dividends compound weekly at the stated rate plus a 5 basis point step-up per missed period, capped at 15% per annum.</p>
      <p>Bitmine Immersion Technologies (common stock: BMNR) is an Ethereum-focused digital asset company, holding over {BITMINE_ETH_HOLDINGS} ETH — the largest corporate Ethereum treasury in the world. Through its MAVAN staking infrastructure platform, Bitmine operates Ethereum validators and staking nodes, generating yield from network validation rewards. The company plans to deploy proceeds from the BMNP offering into ETH acquisition and expanded staking infrastructure, positioning itself as an Ethereum treasury company.</p>
      <p>What makes BMNP genuinely different, to my mind, is that the Ethereum behind it actively earns the dividend through staking rather than simply needing to rise in value. The trade-off is a newer, more complex asset and a fixed rate with no published mechanism to adjust it.</p>
      <p className="font-semibold pt-1">What could go wrong</p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>One asset behind everything.</strong> Bitmine is an Ethereum treasury company holding {BITMINE_ETH_HOLDINGS} ETH. A deep, long Ether bear market shrinks the asset base behind BMNP and the staking income that pays the dividend, and staking yields themselves float (the latest figure I have is a 2.65% seven-day yield).</li>
        <li><strong>Staked ETH isn&apos;t instantly sellable.</strong> About 86% of the holding was staked in early November. Staked coins go through an exit queue before they can be sold, and staking carries slashing risk if a validator misbehaves.</li>
        <li><strong>A fixed rate can&apos;t defend the price.</strong> STRC, SATA and CHAD can raise their rate if the price slips below par. BMNP&apos;s 9.50% is fixed at issue, so if the market wants more yield the only thing that moves is the price.</li>
        <li><strong>The company can call it.</strong> Bitmine can redeem at 110% of par until 10 December 2027, then 105% until 10 June 2029, then par, plus unpaid dividends. It can also redeem everything at the liquidation preference once fewer than 25% of the shares issued remain outstanding. That caps the upside and can end an income stream just when rates elsewhere are lower.</li>
        <li><strong>Debt, or equal-ranking preferred, could appear.</strong> There were no borrowings in the 10-Q to 31 May 2026, but the prospectus says BMNP is junior to any existing and future debt, and Bitmine says it may raise debt or equity to buy more ETH. The terms don&apos;t stop it issuing preferred that ranks equal to BMNP; only stock ranking ahead needs a two-thirds vote of BMNP holders.</li>
        <li><strong>Paying a missed dividend could mean selling ETH.</strong> If a dividend isn&apos;t declared, Bitmine must use commercially reasonable efforts over the next 30 days to raise cash by selling stock, other securities or digital assets. That protects the payment, but it could mean issuing shares or selling ETH at a bad moment, and it is only after 12 months of missed payments that holders can elect a director (two after 18 months).</li>
        <li><strong>A short record.</strong> BMNP began trading on 16 June 2026, so it has no history through a rough patch for Ether, and its weekly schedule is unusual enough that some data feeds have got its dates wrong.</li>
      </ul>
      <a href="https://www.bitminetech.io" target="_blank" rel="noopener noreferrer"
        className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
        Visit Bitminetech.io
      </a>
    </div>
  ),
  CHAD: (
    <div className="space-y-3">
      <p>CHAD is DeFi Development Corp.&apos;s Variable Rate Series C Perpetual Preferred Stock, listed on the Nasdaq. It pays a {ASSET_RATES.CHAD.toFixed(2)}% annual dividend distributed daily in cash, cumulative if ever missed, with a <strong>$10 stated value</strong> rather than the $100 the other instruments here share — a real structural difference, not just a smaller number on the label. Management intends to manage the rate to keep the price within a long-term range, reviewed monthly or more often. CHAD closed its initial offering on 8 September 2026 and is available on most major brokerage platforms.</p>
      <p>As preferred stock, CHAD ranks senior to DeFi Development Corp.&apos;s common stock, and junior to the company&apos;s existing and future indebtedness. The prospectus says net proceeds will go to general corporate purposes, including working capital, buying SOL and strategic initiatives.</p>
      <p>DeFi Development Corp. (Nasdaq: DFDV) describes itself as the first public Digital Asset Treasury company focused on Solana — the same playbook Strategy popularised for Bitcoin, applied to SOL instead. It holds over {DFDV_SOL_HOLDINGS} SOL, the second-largest corporate Solana treasury after Forward Industries, and raises capital — much of it now through CHAD — to keep growing it, positioning the stock as a proxy for Solana accumulation with a preferred-dividend layer on top.</p>
      <p>What I&apos;d flag plainly: CHAD is one of the two smallest instruments on this site — MORE is similar in size — with only a couple of months of trading history and no published rate-adjustment formula the way STRC has. The $10 stated value and daily cadence make it feel closest to SATA in mechanics, but it hasn&apos;t built the track record the longer-established ones have yet. I&apos;m watching how consistently the daily dividend actually lands before I&apos;d call it proven.</p>
      <p className="font-semibold pt-1">What could go wrong</p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Solana concentration.</strong> DeFi Development Corp. holds {DFDV_SOL_HOLDINGS} SOL and raises money, much of it through CHAD, to buy more. If SOL falls hard, the company&apos;s balance sheet and its ability to keep raising capital both suffer.</li>
        <li><strong>The rate is discretionary, and it moves.</strong> There is no formula: the board sets the rate at least monthly, in its sole discretion. It started at 13% and went to 14% for periods starting 1 November 2026. The stated aim is to keep the price between $9.95 and $11.00, so the intention is to cut the rate if the price goes above $11, which puts a ceiling on how much holders can expect to gain. Dividends are cumulative, but each one still needs board declaration.</li>
        <li><strong>Debt ranks ahead of you.</strong> CHAD is junior to the company&apos;s existing and future debt. The prospectus supplement put that at about $215.8 million of debt outstanding at 30 June 2026, and the company can issue more, as well as preferred that ranks equal to CHAD without holders&apos; consent.</li>
        <li><strong>The company can call it.</strong> DeFi Development Corp. can redeem CHAD at any time at $11.00 a share (or a higher price it chooses) plus unpaid dividends, and can redeem all of it if fewer than 25% of the shares issued remain outstanding. That is the top of the stated price range, so it caps the upside and can end the income stream early.</li>
        <li><strong>The reserve is a year&apos;s worth, and may not be cash.</strong> The prospectus sets aside 12 months of dividends at each closing ($1.30 a share, worked out at the original 13% rate), funded with cash, financial instruments and/or digital assets. That is a useful buffer, but SATA&apos;s issuer says it holds 18 months, and a reserve held partly in digital assets can lose value just when it is needed.</li>
        <li><strong>Small and new.</strong> CHAD closed its offering on 8 September 2026 and is one of the two smallest instruments on this site, so spreads can be wider and a big order can move the price.</li>
        <li><strong>A $10 stated value.</strong> It is a different structure from the $100 instruments, so a one-cent move is 0.1% of the price rather than 0.01%. Don&apos;t compare prices across tickers without allowing for it.</li>
      </ul>
      <a href="https://defidevcorp.com" target="_blank" rel="noopener noreferrer"
        className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
        Visit DefiDevCorp.com
      </a>
    </div>
  ),
  MORE: (
    <div className="space-y-3">
      <p>MORE is The Smarter Web Company&apos;s cumulative, variable-rate preferred share, admitted to the London Stock Exchange Main Market on <strong>14 October 2026</strong>. It pays an initial <strong>12% a year on a £100 reference value</strong> — £12 a share — distributed <strong>weekly</strong> in sterling. The retail offer priced the shares at <strong>£90</strong>, which is why the headline yield on the offer price works out nearer 13.3%. The board can vary the rate, but only within the prospectus limits: a 20% cap, a floor of Bank of England base rate plus 1%, and cuts of no more than 0.5% in any four weeks. It can also suspend any weekly payment. Dividends are cumulative, so a missed payment builds up as a non-interest-bearing balance that is paid only when the board resolves to pay it, and while anything is owed no dividend can be paid on the ordinary shares. The company can redeem the shares at any time at £110 plus any unpaid dividends, and holders are non-voting.</p>
      <p>As preferred equity, MORE ranks ahead of the ordinary shares but behind creditors in a winding-up, with a liquidation entitlement of £100 a share plus any unpaid dividends. The initial raise came in at about £10M gross (111,112 shares at £90), below the £15–25M the company first targeted, with a further 100,000 shares held back for sale into the market through Tennyson Capital Partners. Of the net proceeds, £4M is earmarked for additional bitcoin and about £3.85M for working capital and general corporate purposes, including dividend cash reserves. The first dividend is £0.2301 a share, with an ex-dividend date of 22 October and a record date of 23 October.</p>
      <p>The Smarter Web Company is a UK web-services business that also runs a bitcoin treasury: bitcoin is its primary treasury reserve asset, with a stated aim of growing bitcoin per ordinary share over time. It currently holds {SMARTER_WEB_BTC_HOLDINGS} BTC. Its own website is blunt that an investment in the company is not an investment in bitcoin, directly or by proxy. That is worth taking at face value for a preferred share, where the dividend is a corporate obligation rather than a bitcoin price bet. The prospectus does warn, though, that a big fall in bitcoin could eat into the profits the company is legally allowed to pay dividends from.</p>
      <p>What matters most to me about MORE is the currency, not the yield. Every other instrument on this site is priced in dollars, so a UK saver pays a foreign-exchange toll in and out before the dividend does any work. MORE is the first one I can buy in pounds, on a London screen, with no currency conversion at all. The trade-off is a brand-new issuer, a small raise and no track record — I&apos;d want to see the weekly dividend land on time before calling it proven.</p>
      <p className="font-semibold pt-1">What could go wrong</p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>The board can cut or skip a payment.</strong> The rate can be varied within the prospectus limits (a 20% cap, a floor of Bank of England base rate plus 1%, and cuts of no more than 0.5% in any four weeks), and any single weekly payment can be suspended.</li>
        <li><strong>Arrears earn nothing.</strong> A missed dividend builds up as a balance that pays no interest and is paid only when the board resolves to pay it. Until it is cleared no dividend can go to the ordinary shares, but you have no right to the money on a set date.</li>
        <li><strong>Dividends need distributable profits.</strong> The prospectus warns that a big fall in the bitcoin price could eat into the profits the company is legally allowed to pay dividends from, even though the company says an investment in it isn&apos;t an investment in bitcoin.</li>
        <li><strong>The company can call it.</strong> MORE is redeemable by the company at £110, which caps what you can gain if it trades above £100 and can end the income early.</li>
        <li><strong>Behind creditors, and non-voting.</strong> In a winding-up you rank behind the company&apos;s creditors and ahead of the ordinary shares, with no say in how the company is run.</li>
        <li><strong>Very small and untested.</strong> The raise was about £10M (111,112 shares at £90), below the £15–25M targeted, with a further 100,000 shares held back to sell into the market. Trading since 14 October 2026 is thin, so selling quickly may cost you the spread.</li>
      </ul>
      <a href="https://www.smarterwebcompany.co.uk" target="_blank" rel="noopener noreferrer"
        className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
        Visit SmarterWebCompany.co.uk
      </a>
    </div>
  ),
};

// ── Strategy's other preferreds and Strive's SATS ─────────────────────────────────────────────
// Reference-tier hubs: same tools as the main tickers, generated from one helper rather than
// five hand-written blocks. Copy is factual (terms from each issuer's filings) plus Robin's own
// view paragraph per ticker, written in his style.
const toolsFor = (t, { govt = 'US Treasuries', money = 'dollar', cadence = 'quarterly', par = '$100' } = {}) => {
  const low = t.toLowerCase();
  return [
    { href: `/chart?stock=${low}`, label: 'Live Price Chart', description: `Track the ${t} market price against its ${par} stated value. As the price moves, the effective yield changes — use the chart to spot when ${t} trades at a premium or discount and what that means for your entry yield.` },
    { href: `/projector?stock=${low}`, label: 'Growth Projector', description: `Enter an investment amount and time horizon to model projected income and portfolio growth from holding ${t}. Adjust the reinvestment rate to see the compounding effect of ${cadence} dividends, and compare returns against ${govt} and bank savings.` },
    { href: `/vs-treasuries?stock=${low}`, label: govt === 'UK gilts' ? 'vs Gilts' : 'vs Treasuries', description: `Compare the income from ${t}'s dividend against ${govt} and bank savings over any time period. Enter your investment amount and the tool shows the difference in ${money} terms.` },
    { href: `/dividends?stock=${low}`, label: 'Dividend History', description: `A record of every ${t} dividend payment — per-share amount and payment date. Enter your holding size to calculate what you received or will receive from each ${cadence} distribution.` },
  ];
};
TOOLS.STRK = toolsFor('STRK');
TOOLS.STRF = toolsFor('STRF');
TOOLS.STRD = toolsFor('STRD');
TOOLS.STRE = toolsFor('STRE', { money: 'euro', par: '€100' });
TOOLS.SATS = toolsFor('SATS', { cadence: 'daily' });

const Visit = ({ href, label }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className="inline-block text-sm underline mt-1" style={{ color: 'var(--accent-gold)' }}>
    {label}
  </a>
);

const TRACK_NOTE = (
  <p className="text-xs italic">
    I track STRC, STRF, STRK, STRD, STRE, SATA, SATS, BMNP, CHAD and MORE daily and hold positions in MSTR and ASST. Prices and yields quoted in the text above are from the date shown and will have moved. Not financial advice.
  </p>
);

DESCRIPTIONS.STRK = (
  <div className="space-y-3">
    <p>STRK is Strategy&apos;s 8.00% Series A Perpetual Strike Preferred Stock, listed on the Nasdaq. It pays a fixed 8.00% annual dividend on a $100 stated value ($8.00 a share a year), in cash, cumulative if ever missed. It pays $2.00 a quarter until 31 December 2026, then every calendar day from 1 January 2027. Unlike STRC and STRF, it is <strong>convertible</strong>: each share can convert into 0.1 share of MSTR common stock, so holders get an equity option alongside the income.</p>
    <p>STRK ranks below Strategy&apos;s debt, STRF, STRC and STRE, and above STRD and the common stock.</p>
    <p>The number I look at first on STRK is the conversion price. 0.1 of an MSTR share per STRK share works out at an initial conversion price of $1,000 for each MSTR share. When STRK launched in February 2025, with 7.3 million shares sold at $80 (about $584 million gross), MSTR was trading at $340.09. On 10 November 2026 it was $121.07. MSTR would need to rise more than eightfold before converting beats simply holding the income, and a share of STRK would convert today into about $12 of MSTR stock. The market is pricing the option as close to worthless, so STRK trades on its dividend instead: $8 a year on a price of $67.26 is about 11.9%, which is more than STRF&apos;s 9.8% even though STRK&apos;s headline rate is two points lower.</p>
    <p>My view: I treat STRK as a fixed 8% preferred with a free option on MSTR attached, not as an equity bet. If MSTR ever climbs back towards $1,000 the option becomes the story, but I wouldn&apos;t buy it for that. The wider picture of where it sits is in my <Link href="/blog/strategy-capital-structure" style={{ color: 'var(--accent-gold)' }}>Strategy capital structure article</Link>.</p>
    <p>Strategy (formerly MicroStrategy) is a Nasdaq-listed Bitcoin treasury company and the world&apos;s largest corporate holder of Bitcoin, with over {STRATEGY_BTC_HOLDINGS} BTC.</p>
    <p className="font-semibold pt-1">What could go wrong</p>
    <ul className="list-disc pl-5 space-y-1.5">
      <li><strong>The conversion option is far out of the money.</strong> Conversion needs MSTR to reach about $1,000, and at the price I quote above it is nowhere near. You are really holding an 8% preferred, and it prices like one.</li>
      <li><strong>The price can sit well below par.</strong> STRK is trading far below its $100 stated value, so the yield on today&apos;s price is higher than 8% but you take on the capital risk that comes with it, which is the part the headline rate leaves out.</li>
      <li><strong>Near the bottom of the queue.</strong> STRK ranks below Strategy&apos;s debt, STRF, STRC and STRE, and above only STRD and the common stock.</li>
      <li><strong>Dividends are declared, not owed.</strong> They are cumulative if missed, so a skipped payment builds up, but it still has to be declared to be paid, and it all depends on one Bitcoin-heavy company.</li>
    </ul>
    {TRACK_NOTE}
    <Visit href="https://www.strategy.com" label="Visit Strategy.com" />
  </div>
);
DESCRIPTIONS.STRF = (
  <div className="space-y-3">
    <p>STRF is Strategy&apos;s 10.00% Series A Perpetual Strife Preferred Stock, listed on the Nasdaq. It pays a fixed 10.00% annual dividend on a $100 stated value ($10.00 a share a year), in cash, cumulative if ever missed. It pays $2.50 a quarter until 31 December 2026, then every calendar day from 1 January 2027.</p>
    <p>STRF is the most senior of Strategy&apos;s preferred series: only Strategy&apos;s debt ranks ahead of it, and it ranks ahead of STRC, STRE, STRK and STRD. Because the rate is fixed and the instrument trades close to its stated value, STRF behaves most like conventional preferred income of the Strategy range.</p>
    <p>A detail that is easy to miss is that STRF didn&apos;t launch at $100. In March 2025 Strategy sold 8.5 million shares at $85, about $722.5 million gross, so the first buyers were paid 11.8% on the money they put in. On 10 November 2026 STRF was $102.44, which makes the yield on today&apos;s price 9.8%. I think of that whenever STRF gets called boring: buyers who came in at $85 are up about 20% on the price and have collected the dividend as well. Anyone buying now gets the dividend and not much else, and a price above $100 means a yield below the 10% headline.</p>
    <p>My view: STRF is the one I use as the yardstick for the rest of Strategy&apos;s range. It pays less than STRC (12%) and less than STRK or STRD at their current prices, and what you get for that is the top seat in the queue and a rate that doesn&apos;t move. STRC is the more actively managed rate, and I compare the two in <Link href="/blog/strategy-capital-structure" style={{ color: 'var(--accent-gold)' }}>my Strategy capital structure article</Link>.</p>
    <p>Strategy (formerly MicroStrategy) is a Nasdaq-listed Bitcoin treasury company and the world&apos;s largest corporate holder of Bitcoin, with over {STRATEGY_BTC_HOLDINGS} BTC.</p>
    <p className="font-semibold pt-1">What could go wrong</p>
    <ul className="list-disc pl-5 space-y-1.5">
      <li><strong>A price above par means a yield below 10%.</strong> At the price I quote above the yield is below the 10.00% headline, and you are paying a premium to the $100 stated value.</li>
      <li><strong>The fixed rate can&apos;t be raised.</strong> STRC&apos;s rate can be adjusted if the price slips. STRF&apos;s can&apos;t, so if market yields rise the only thing that can give is the price.</li>
      <li><strong>Senior, but still equity.</strong> Only Strategy&apos;s debt ranks ahead of STRF, but debt does rank ahead, and a preferred dividend is declared by the board, not guaranteed like bond interest.</li>
      <li><strong>One issuer, one asset.</strong> All of Strategy&apos;s preferreds depend on the same company, with {STRATEGY_BTC_HOLDINGS} BTC at the centre of the balance sheet.</li>
    </ul>
    {TRACK_NOTE}
    <Visit href="https://www.strategy.com" label="Visit Strategy.com" />
  </div>
);
DESCRIPTIONS.STRD = (
  <div className="space-y-3">
    <p>STRD is Strategy&apos;s 10.00% Series A Perpetual Stride Preferred Stock, listed on the Nasdaq. It pays a stated 10.00% annual dividend on a $100 stated value ($10.00 a share a year), in cash, at $2.50 a quarter until 31 December 2026 and then every calendar day from 1 January 2027. Unlike STRF, STRK and STRC, STRD&apos;s dividend is <strong>non-cumulative</strong>: a payment that isn&apos;t declared doesn&apos;t build up as an amount owed.</p>
    <p>STRD is the most junior of Strategy&apos;s preferred series, ranking just above the common stock. That position, together with the non-cumulative dividend, is why it trades well below its $100 stated value, and why its effective yield — the dividend against the price you actually pay — is well above the 10% headline rate.</p>
    <p>STRD is the one I would read the prospectus twice for. It launched in June 2025 at $85 a share, with 11,764,700 shares and about $1.0 billion gross. On 10 November 2026 it was $68.50: below what the first buyers paid, and about 31% under its stated value. At that price $10 a year is a yield of about 14.6%. Strategy only pays a dividend &quot;when, as and if declared&quot;, and with STRD a skipped payment is gone for good. I read the extra yield as the price the market puts on that right to skip.</p>
    <p>My view: STRD works for me as a gauge of how worried the market is about Strategy&apos;s dividend bill. If it starts moving back towards $100, the worry is fading; while it sits near $70 the market is telling you what it thinks of a preferred that can be skipped without penalty. That makes it the hardest of the Strategy series to hold with confidence, whatever the headline yield says. See <Link href="/blog/strategy-capital-structure" style={{ color: 'var(--accent-gold)' }}>my Strategy capital structure article</Link> for where it ranks.</p>
    <p>Strategy (formerly MicroStrategy) is a Nasdaq-listed Bitcoin treasury company and the world&apos;s largest corporate holder of Bitcoin, with over {STRATEGY_BTC_HOLDINGS} BTC.</p>
    <p className="font-semibold pt-1">What could go wrong</p>
    <ul className="list-disc pl-5 space-y-1.5">
      <li><strong>A skipped dividend is gone for good.</strong> STRD is non-cumulative, so a payment that isn&apos;t declared doesn&apos;t build up as an amount owed. STRF, STRK and STRC are cumulative.</li>
      <li><strong>The most junior preferred.</strong> STRD ranks just above the common stock and below everything else Strategy has issued, so in a downturn it takes losses first among the preferreds.</li>
      <li><strong>The high yield is the market&apos;s price for those risks.</strong> The price I quote above is far below the $100 stated value, which is why the yield on that price is well above 10%. That is the market charging you for the right to skip.</li>
      <li><strong>Price gap.</strong> On 10 November STRD was $68.50 and STRF $102.44, which shows how differently the market treats the two.</li>
    </ul>
    {TRACK_NOTE}
    <Visit href="https://www.strategy.com" label="Visit Strategy.com" />
  </div>
);
DESCRIPTIONS.STRE = (
  <div className="space-y-3">
    <p>STRE is Strategy&apos;s 10.00% Series A Perpetual Stream Preferred Stock — its only <strong>euro-denominated</strong> preferred. It has a €100 stated value and pays a fixed 10.00% a year (€10.00 a share, €2.50 a quarter) in euros, cumulative if ever missed. It is listed on the Luxembourg Stock Exchange&apos;s Euro MTF market, not on Nasdaq, and is available only to professional and institutional investors in the European Economic Area — not to retail investors, and not in the UK.</p>
    <p>STRE ranks below Strategy&apos;s debt, STRF and STRC, and above STRK, STRD and the common stock.</p>
    <p>STRE is the Strategy instrument I find hardest to follow, because the price isn&apos;t public in the way the others are. The price shown here is the indicative mid-point of bid and ask reported by a market maker, taken from Strategy&apos;s own STRE page and updated by hand — €79 on 13 October — so it may lag the market. It is not a live quote and I wouldn&apos;t trade off it.</p>
    <p>What I can say with confidence comes from the prospectus. In early November 2025 Strategy sold 7,750,000 shares at €80, about €620 million gross, after upsizing the deal from the 3.5 million shares it launched with. At €79 the yield on that indicative price is about 12.7%. The demand was real, and it came from European institutions rather than from the retail buyers who dominate the dollar series.</p>
    <p>My view: I track STRE less for anything my readers can buy and more for what it says about where Strategy goes for money. If you&apos;re in the UK, MORE is the nearest thing you can actually hold in a local currency, and I explain why that matters in <Link href="/blog/more-preferred-uk-investor-fx" style={{ color: 'var(--accent-gold)' }}>my article on MORE and the currency toll</Link>.</p>
    <p className="font-semibold pt-1">What could go wrong</p>
    <ul className="list-disc pl-5 space-y-1.5">
      <li><strong>You probably can&apos;t buy it.</strong> STRE is listed on the Luxembourg Euro MTF market and is only open to professional and institutional investors in the European Economic Area, not to retail investors and not in the UK.</li>
      <li><strong>The price isn&apos;t a live quote.</strong> It is an indicative mid-point from a market maker, taken from Strategy&apos;s own STRE page and updated by hand, so it can lag the real market. I wouldn&apos;t trade off it.</li>
      <li><strong>Euro exposure.</strong> STRE is priced and paid in euros. A sterling or dollar-based holder carries the currency risk as well as the Strategy risk.</li>
      <li><strong>Thin and hard to exit.</strong> It sits in a small, professional-only market, so selling a size could be slow or costly.</li>
      <li><strong>Below STRF and STRC.</strong> STRE ranks below Strategy&apos;s debt, STRF and STRC, with the same single-company, Bitcoin-heavy exposure as the dollar series.</li>
    </ul>
    {TRACK_NOTE}
    <Visit href="https://www.strategy.com/stre/learn" label="Visit Strategy.com/stre" />
  </div>
);
DESCRIPTIONS.SATS = (
  <div className="space-y-3">
    <p>SATS is Strive&apos;s 15.00% Series A Perpetual SATS Preferred Stock, listed on the Nasdaq Global Market. On 15 October 2026 Strive priced 7,000,000 shares at $90 each (about $630 million gross), against a $100 stated value, after upsizing the deal from 5 million shares two days earlier. It pays a fixed 15.00% annual dividend ($15.00 a share a year) in cash on each business day, if declared and cumulative if ever missed. The first payment was expected on 9 November 2026.</p>
    <p>At closing on 20 October Strive added to its dividend reserve an amount equal to 18 months of SATS dividends, $22.50 a share, or about $157.5 million across the 7 million shares. SATS ranks below Strive&apos;s SATA preferred, so it carries more risk than SATA, which is the trade-off for the higher rate.</p>
    <p>SATS is the first preferred I track with a rate that doesn&apos;t move: the 15% is fixed for life, unlike SATA, where Strive adjusts the rate to try to hold the price near par. On 10 November it was trading at $95.49, which makes the yield on that price about 15.7%. Buyers at the $90 issue price earn 16.7% on what they paid, and each point the price climbs towards $100 takes some of that away. That is the number I&apos;m watching.</p>
    <p>My view: the structure is better than the rate. The reserve, the narrow redemption rights and the buy-back right on a takeover all favour holders, and Strive has no debt ahead of either preferred. Against that, SATS is the junior of two preferreds issued by a company with one volatile asset, and nothing stops Strive adding stock that ranks ahead or equal later. I went through the prospectus in <Link href="/blog/sats-strive-15-percent-fixed-preferred" style={{ color: 'var(--accent-gold)' }}>my SATS article</Link>.</p>
    <p>Strive is a Nasdaq-listed Bitcoin treasury and asset management company, with over {STRIVE_BTC_HOLDINGS} Bitcoin.</p>
    <p className="font-semibold pt-1">What could go wrong</p>
    <ul className="list-disc pl-5 space-y-1.5">
      <li><strong>Junior to SATA.</strong> SATS ranks below SATA, which is why it pays 15% against SATA&apos;s {ASSET_RATES.SATA}%. In a downturn it is hit first of the two.</li>
      <li><strong>More ranking stock can be added.</strong> Nothing stops Strive issuing stock that ranks ahead of or equal to SATS later, which would dilute your claim on the same assets.</li>
      <li><strong>The rate can&apos;t be adjusted.</strong> The 15% is fixed for life. SATA&apos;s rate can be moved to help the price, but SATS has to rely on the price alone. A price above $90 also cuts the return a buyer gets on what they paid.</li>
      <li><strong>The reserve isn&apos;t locked away.</strong> The $157.5 million added at closing is meant to cover 18 months of SATS dividends, but Strive&apos;s Q3 10-Q describes the dividend reserve it is added to as cash and marketable securities with no lien or contractual restriction.</li>
      <li><strong>Bitcoin concentration and a short record.</strong> Strive holds {STRIVE_BTC_HOLDINGS} Bitcoin, and SATS only priced on 15 October 2026, so it has no history through a rough patch.</li>
      <li><strong>Dividends are declared, not promised.</strong> SATS is cumulative if missed, but each payment still has to be declared by Strive&apos;s board.</li>
    </ul>
    {TRACK_NOTE}
    <Visit href="https://strive.com" label="Visit Strive.com" />
  </div>
);

export default function AssetHub({ ticker, name }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-8">
      <SubNav ticker={ticker} />

      <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-center">
        {ticker} — {name}
      </h1>

      <IssuerCards selected={ticker} />

      <PendingRateNote ticker={ticker} />
      <DailyProposalNote ticker={ticker} />

      {/* Live price + data cards (client-rendered) */}
      <AssetHubLive ticker={ticker} />

      {/* About section — server-rendered for SEO */}
      <div className="card p-6 rounded-xl mb-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-semibold mb-3">About {ticker}</h2>
        <div className="text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
          {DESCRIPTIONS[ticker]}
          <CapitalStructure ticker={ticker} />
        </div>
      </div>

      {/* Tools section */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOOLS[ticker].map(tool => (
            <Link
              key={tool.href}
              href={tool.href}
              prefetch={false}
              className="block p-5 rounded-xl transition-opacity hover:opacity-80"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <p className="font-semibold text-sm mb-2" style={{ color: 'var(--accent-gold)' }}>{tool.label}</p>
              <p className="text-sm leading-6" style={{ color: 'var(--text-muted)' }}>{tool.description}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mb-6 p-5 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
          A yield like this always comes with risk — board discretion over dividends, rate changes, and crypto-collateral volatility among them.{' '}
          <Link href="/risks" prefetch={false} style={{ color: 'var(--accent-gold)' }}>Read the full risk guide →</Link>
        </p>
      </div>


      <div className="mt-8 p-5 rounded-xl" style={{ background: 'rgba(200,137,58,0.08)', border: '1px solid var(--accent-gold)' }}>
        <p className="text-sm font-medium" style={{ color: 'var(--accent-gold)' }}>Important Disclaimer</p>
        <p className="text-sm mt-2 leading-6" style={{ color: 'var(--text-muted)' }}>
          Digital Credit Yield is not a financial advisor. All content is provided for educational
          and research purposes only. Nothing on this site constitutes financial advice, investment
          advice, or a solicitation to buy or sell any financial instrument. Always consult a qualified
          financial adviser before making investment decisions.
        </p>
      </div>
    </div>
  );
}
