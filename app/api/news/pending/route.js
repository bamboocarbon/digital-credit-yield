import { NextResponse } from 'next/server';
import { savePending, approveToken, isDate, seenKeys } from '@/lib/newsStore';

export const dynamic = 'force-dynamic';

// Called by the "News report" GitHub workflow with the day's report JSON. Stores it as pending
// (nothing goes on the site) and returns the one-day approve link that goes in Robin's review email.
export async function POST(request) {
  if (request.headers.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  }
  const report = await request.json();
  const bad = [];
  if (!isDate(report?.date)) bad.push('date');
  if (!Array.isArray(report?.stories) || !report.stories.length) bad.push('stories');
  for (const s of report?.stories || []) {
    if (!s.ticker || !s.headline || !s.body || !String(s.sourceUrl || '').startsWith('https://')) bad.push(`story ${s.ticker || '?'}`);
  }
  if (bad.length) return NextResponse.json({ error: `Invalid report: ${bad.join(', ')}` }, { status: 400 });

  // Only today's news: drop any story whose source was already published or reported in the last 7 days.
  const seen = await seenKeys(report.date);
  const fresh = report.stories.filter(s => !seen.has(`${s.ticker}|${s.sourceUrl}`));
  const dropped = report.stories.filter(s => seen.has(`${s.ticker}|${s.sourceUrl}`)).map(s => `${s.ticker}: ${s.headline}`);
  const filtered = { ...report, stories: fresh };
  if (!fresh.length) return NextResponse.json({ approveUrl: null, report: filtered, dropped });

  await savePending({ date: report.date, stories: fresh });
  const base = process.env.SITE_URL || 'https://www.digitalcredityield.com';
  return NextResponse.json({ approveUrl: `${base}/news-approve?date=${report.date}&token=${approveToken(report.date)}`, report: filtered, dropped });
}
