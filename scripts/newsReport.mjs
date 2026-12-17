// Builds the DCY news report (PDF + PNG) from the JSON the daily scan writes, and emails it for review.
// Usage: node scripts/newsReport.mjs <report.json> <outDir> [--send]
// Needs Chrome (CHROME_BIN) and pdftoppm; --send also needs RESEND_API_KEY. Format: see CLAUDE.md.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const RECIPIENT = 'robin.gillingham@hotmail.co.uk';
const COLOUR = { STRC: '#4ade80', SATA: '#3b82f6', BMNP: '#fde047', CHAD: '#7f1d1d', MORE: '#a855f7' };
const DARK_TEXT = ['STRC', 'BMNP'];
const ISSUERS = [['Strategy', 'STRC'], ['Strive', 'SATA'], ['Bitmine', 'BMNP'], ['DeFi Development', 'CHAD'], ['Smarter Web', 'MORE']];

const [input, outDir] = process.argv.slice(2);
const send = process.argv.includes('--send');
const report = JSON.parse(readFileSync(input, 'utf8'));

// Fail loudly rather than send a report with a gap in it.
const problems = [];
if (!/^\d{4}-\d{2}-\d{2}$/.test(report.date || '')) problems.push('date must be YYYY-MM-DD');
if (!Array.isArray(report.stories) || !report.stories.length) problems.push('stories is empty');
for (const [i, s] of (report.stories || []).entries()) {
  for (const k of ['ticker', 'headline', 'body', 'sourceLabel', 'sourceUrl']) if (!s[k]) problems.push(`story ${i + 1}: missing ${k}`);
  if (s.sourceUrl && !s.sourceUrl.startsWith('https://')) problems.push(`story ${i + 1}: sourceUrl must be https`);
  // Only today's news: the filing or announcement must be dated the report day, or the day before
  // (late-filed items the previous scan could not see). Older items are repeats.
  const ageDays = (Date.parse(`${report.date}T00:00:00Z`) - Date.parse(`${s.announced}T00:00:00Z`)) / 86400000;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.announced || '') || !(ageDays >= 0 && ageDays <= 1)) problems.push(`story ${i + 1} (${s.ticker}): "announced" must be ${report.date} or the day before; older news is a repeat`);
}
for (const [, t] of ISSUERS) for (const k of ['change', 'total']) if (!report.holdings?.[t]?.[k]) problems.push(`holdings.${t}.${k} is missing`);
if ((report.stories || []).filter(s => s.top).length > 1) problems.push('only one story can be top');
if (problems.length) throw new Error(`Report not built:\n- ${problems.join('\n- ')}`);

const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${report.date}T00:00:00Z`)).replace(',', '');

const stories = [...report.stories].sort((a, b) => Boolean(b.top) - Boolean(a.top)).map(s => `
<div class="card${s.top ? ' lead' : ''}">${s.top ? '<em>TOP STORY</em>' : ''}
<h3><span style="background:${COLOUR[s.ticker] || '#c8893a'};color:${COLOUR[s.ticker] && !DARK_TEXT.includes(s.ticker) ? '#fff' : '#0a0f1e'}">${esc(s.ticker)}</span>${esc(s.headline)}</h3>
<p>${esc(s.body)}</p><a href="${esc(s.sourceUrl)}">Source: ${esc(s.sourceLabel)}</a></div>`).join('');

const rows = ISSUERS.map(([name, t]) => `<tr><td>${name}</td><td>${t}</td><td>${esc(report.holdings[t].change)}</td><td>${esc(report.holdings[t].total)}</td></tr>`).join('');

const html = `<!doctype html><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#0a0f1e;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:210mm;font-family:Arial,Helvetica,sans-serif;color:#f9fafb}
nav{background:#111827;border-bottom:1px solid #1f2937;padding:4mm 12mm;display:flex;justify-content:space-between;align-items:center;font-size:9pt;color:#9ca3af}
nav b{color:#f9fafb;font-size:13pt}nav i{display:inline-block;width:3mm;height:3mm;background:#c8893a;border-radius:2px;margin-right:2.5mm}
header{text-align:center;padding:5mm 12mm 4mm}header h1{font-size:25pt}
header div{margin-top:2mm;font-size:13pt;color:#9ca3af}
header h2{display:inline-block;margin-top:3mm;border:1px solid #f5a623;color:#f5a623;border-radius:10px;padding:2.5mm 5mm;font-size:15pt}
main{padding:0 12mm}.card{background:#111827;border:1px solid #1f2937;border-radius:10px;padding:3mm 5mm;margin-bottom:2.6mm;break-inside:avoid}
.lead{border-color:#c8893a;position:relative;margin-top:2mm}.lead em{position:absolute;top:-2mm;right:5mm;background:#c8893a;color:#0a0f1e;font-style:normal;font-size:7.5pt;font-weight:700;letter-spacing:.5px;padding:.6mm 2.5mm;border-radius:4px}
h3{font-size:11.5pt;margin-bottom:1.5mm}h3 span{font-size:8pt;padding:2px 6px;border-radius:4px;margin-right:7px;vertical-align:1px}
p{font-size:9.3pt;line-height:1.4;color:#d1d5db}a{display:inline-block;margin-top:1mm;font-size:7.8pt;color:#c8893a;text-decoration:none}
h4{font-size:8.5pt;color:#9ca3af;text-transform:uppercase;letter-spacing:.5px;margin-bottom:1mm}
table{width:100%;border-collapse:collapse;font-size:9pt}td{padding:1.1mm 0;border-top:1px solid #1f2937;color:#9ca3af}td:nth-child(3){text-align:right;padding-right:6mm}td:last-child{text-align:right;font-weight:700;color:#c8893a}
footer{padding:3mm 12mm;font-size:7pt;color:#6b7280;text-align:center;break-inside:avoid}
</style>
<nav><span><i></i><b>Digital Credit Yield</b></span><span>digitalcredityield.com &middot; @DCYieldHub</span></nav>
<header><h1>Daily News Report</h1><div>${longDate}</div><h2>Tracking STRC, SATA, BMNP, CHAD and MORE for growth</h2></header>
<main>${stories}<div class="card"><h4>Treasury holdings: latest weekly change and total</h4><table>${rows}</table></div></main>
<footer>Compiled from company filings and announcements; check the original documents before relying on any figure.<br>Not financial advice. For information only. Always do your own research before making any investment decisions.</footer>`;

mkdirSync(outDir, { recursive: true });
const name = `DCY-News-Report-${report.date}`;
const page = resolve(outDir, `${name}.html`);
const pdf = resolve(outDir, `${name}.pdf`);
writeFileSync(page, html);
execFileSync(process.env.CHROME_BIN || 'google-chrome', ['--headless=new', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 60000 });
execFileSync('pdftoppm', ['-png', '-r', '200', pdf, join(outDir, name)]);
const files = readdirSync(outDir).filter(f => f.startsWith(name) && /\.(pdf|png)$/.test(f)).sort();
console.log(`Built: ${files.join(', ')}`);

if (send) {
  if (!process.env.RESEND_API_KEY) throw new Error('Missing RESEND_API_KEY');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Digital Credit Yield <contact@digitalcredityield.com>',
      to: RECIPIENT,
      subject: `For review: DCY News Report, ${longDate}`,
      text: 'Draft news report attached (PDF, plus PNG for X). Check the figures against the source links before publishing. It has not been sent to anyone else.'
        + (process.env.APPROVE_URL ? `\n\nHappy with it? Approve to add these stories to the homepage and news calendar:\n${process.env.APPROVE_URL}\n(Opens a page with a button; nothing is published until you press it.)` : ''),
      attachments: files.map(f => ({ filename: f, content: readFileSync(join(outDir, f)).toString('base64') })),
    }),
  });
  if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`);
  console.log('Emailed for review.');
}
