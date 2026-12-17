// One-off: turns the daily reports already pushed to claude/news-report-* branches into news items for the
// calendar history. Dry run by default; prints the JSON to stdout. Merging into the live list is done by
// POSTing it to /api/news one item at a time (or via the approve flow). Skips days that already have a
// hand-entered item for the same ticker. Usage: node scripts/backfillNews.mjs > backfill.json
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const live = await (await fetch('https://www.digitalcredityield.com/api/news?all=1')).json();
const have = new Set(live.map(i => `${i.date}|${i.tag}`));
const out = [];
for (const b of git('branch', '-r', '--list', 'origin/claude/news-report-*').split('\n').map(s => s.trim()).filter(Boolean)) {
  if (b.endsWith('-test')) continue;
  const r = JSON.parse(git('show', `${b}:data/news-report/latest.json`));
  const seen = {};
  for (const s of r.stories) {
    seen[s.ticker] = (seen[s.ticker] || 0) + 1;
    if (have.has(`${r.date}|${s.ticker}`)) continue;
    out.push({ id: `rpt-${r.date}-${s.ticker}-${seen[s.ticker]}`, date: r.date, tag: s.ticker, headline: s.headline, description: s.body, url: s.sourceUrl, source: 'report' });
  }
}
console.log(JSON.stringify(out, null, 1));
console.error(`${out.length} items to add (live list has ${live.length})`);
