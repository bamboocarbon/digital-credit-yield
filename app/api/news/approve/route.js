import { NextResponse } from 'next/server';
import { loadPending, storiesToItems, tokenOk, updateNews } from '@/lib/newsStore';

export const dynamic = 'force-dynamic';

// POST only (the approve page's button). A GET link would be fired by email scanners and approve by itself.
export async function POST(request) {
  const { date, token } = await request.json().catch(() => ({}));
  if (!tokenOk(date, token)) return NextResponse.json({ error: 'Invalid or expired link' }, { status: 403 });
  const report = await loadPending(date);
  if (!report) return NextResponse.json({ error: 'No pending report for that date' }, { status: 404 });

  const incoming = storiesToItems(report);
  const ids = new Set(incoming.map(i => i.id));
  let added = 0;
  await updateNews(items => {
    const existing = new Set(items.map(i => i.id));
    added = incoming.filter(i => !existing.has(i.id)).length;
    return [...incoming, ...items.filter(i => !ids.has(i.id))]; // re-approving a day updates in place
  });
  return NextResponse.json({ ok: true, date, published: incoming.length, added });
}
