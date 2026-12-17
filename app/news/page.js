import NewsCalendar from './NewsCalendar';
import { loadNews, sortNews } from '@/lib/newsStore';

export const dynamic = 'force-dynamic';
export const metadata = {
  alternates: { canonical: '/news' },
  title: 'News Calendar: STRC, SATA, BMNP, CHAD and MORE',
  description: 'A day-by-day calendar of company news for the Bitcoin, Ethereum and Solana treasury preferred stocks: treasury purchases, dividend changes, buybacks and filings.',
};

export default async function NewsPage() {
  let items = [];
  try { ({ items } = await loadNews()); } catch {}
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">News Calendar</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
        Company news for STRC, SATA, BMNP, CHAD and MORE, by day. Each story links to its source filing or announcement.
      </p>
      <NewsCalendar items={sortNews(items)} />
    </div>
  );
}
