import { put } from '@vercel/blob';
import crypto from 'node:crypto';
import { blobUrl } from '@/lib/blobUrl';

// News lives in one Blob file (dcy-news.json). Each save is read-modify-write, and Blob reads can be
// served from an edge cache for up to ~a minute after a write, so every write is conditional on the
// ETag of the list it was built from (ifMatch): a stale read makes the write fail, and we re-read and retry.
// The list is now a full history (calendar page); the homepage and admin only ask for the newest 20.
export const NEWS_CAP = 5000;
export const HOME_LIMIT = 20;

async function readBlob(pathname) {
  const res = await fetch(`${blobUrl(pathname)}?t=${Date.now()}`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
  });
  if (res.status === 404) return { data: null, etag: null };
  // Anything else unreadable must NOT look like "no news": a write built on an empty list would wipe the real one.
  if (!res.ok) throw new Error(`blob read failed (${pathname}): ${res.status}`);
  const etag = (res.headers.get('etag') || '').replace(/^W\//, '') || null; // Blob's ifMatch only matches the strong form
  return { data: await res.json(), etag };
}

export async function loadNews({ raw = false } = {}) {
  const { data, etag } = await readBlob('dcy-news.json');
  let items = data || [];
  // Dev-only preview: NEWS_PREVIEW_FILE adds draft items (e.g. the backfill) to what is READ, so the
  // calendar can be checked before anything is published. Never active in production, never written back.
  if (!raw && process.env.NEWS_PREVIEW_FILE && process.env.NODE_ENV !== 'production') {
    try {
      const extra = JSON.parse((await import('node:fs')).readFileSync(process.env.NEWS_PREVIEW_FILE, 'utf8'));
      const have = new Set(items.map(i => i.id));
      items = [...items, ...extra.filter(i => !have.has(i.id))];
    } catch {}
  }
  return { items, etag };
}

// Apply `change(items)` to the latest list and save it. `change` may return null to abort. Retries when stale.
export async function updateNews(change) {
  for (let attempt = 0; attempt < 8; attempt++) {
    let items, etag;
    try {
      ({ items, etag } = await loadNews({ raw: true })); // raw: never save preview items
    } catch (err) {
      if (attempt === 7) throw err;
      await new Promise(r => setTimeout(r, 600 * (attempt + 1)));
      continue;
    }
    const updated = change(items);
    if (updated === null) return { items, saved: false };
    try {
      if (items.length) { // one rolling backup of the list as it was before this change
        await put('dcy-news-prev.json', JSON.stringify(items), {
          access: 'private', contentType: 'application/json', allowOverwrite: true, cacheControlMaxAge: 60,
        });
      }
      await put('dcy-news.json', JSON.stringify(updated.slice(0, NEWS_CAP)), {
        access: 'private', contentType: 'application/json', allowOverwrite: true, cacheControlMaxAge: 60,
        ...(etag ? { ifMatch: etag } : {}),
      });
      return { items: updated, saved: true };
    } catch (err) {
      const stale = err?.name === 'BlobPreconditionFailedError' || err?.constructor?.name === 'BlobPreconditionFailedError' || /precondition|etag/i.test(String(err?.message));
      if (!stale || attempt === 7) throw err;
      await new Promise(r => setTimeout(r, 600 * (attempt + 1)));
    }
  }
}

export const sortNews = items => [...items].sort((a, b) => b.date.localeCompare(a.date));

// ---- pending daily reports (waiting for Robin's approval) ----
const pendingPath = date => `dcy-news-pending-${date}.json`;
export const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '');

export async function savePending(report) {
  await put(pendingPath(report.date), JSON.stringify(report), {
    access: 'private', contentType: 'application/json', allowOverwrite: true, cacheControlMaxAge: 0,
  });
}
export async function loadPending(date) {
  const { data } = await readBlob(pendingPath(date));
  return data;
}

// Report stories -> news items. Ids are stable (date + ticker + position) so approving a re-pushed
// report for the same day updates in place and only adds the stories that are new.
export function storiesToItems(report) {
  const seen = {};
  return report.stories.map(s => {
    seen[s.ticker] = (seen[s.ticker] || 0) + 1;
    return {
      id: `rpt-${report.date}-${s.ticker}-${seen[s.ticker]}`,
      date: report.date, tag: s.ticker, headline: s.headline,
      description: s.body, url: s.sourceUrl, source: 'report',
    };
  });
}

// ---- signed approve links (HMAC of the date, keyed with CRON_SECRET; never leaves the server) ----
export const approveToken = date =>
  crypto.createHmac('sha256', `news-approve:${process.env.CRON_SECRET || ''}`).update(date).digest('hex').slice(0, 40);
export function tokenOk(date, token) {
  if (!process.env.CRON_SECRET || !isDate(date) || typeof token !== 'string') return false;
  const a = Buffer.from(approveToken(date)), b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Stories (ticker + source link) already published, or pending from the previous 7 days. A story whose
// source was already reported is not news today, so /api/news/pending strips it from a new report.
export async function seenKeys(date) {
  const keys = new Set();
  const { items } = await loadNews({ raw: true });
  for (const i of items) if (i.url) keys.add(`${i.tag}|${i.url}`);
  for (let k = 1; k <= 7; k++) {
    const d = new Date(Date.parse(`${date}T00:00:00Z`) - k * 86400000).toISOString().slice(0, 10);
    const p = await loadPending(d).catch(() => null);
    for (const s of p?.stories || []) keys.add(`${s.ticker}|${s.sourceUrl}`);
  }
  return keys;
}
