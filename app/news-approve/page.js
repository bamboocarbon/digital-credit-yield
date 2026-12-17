import ApproveButton from './ApproveButton';
import { loadPending, tokenOk } from '@/lib/newsStore';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Approve news report', robots: { index: false, follow: false } };

export default async function NewsApprovePage({ searchParams }) {
  const { date, token } = await searchParams;
  const ok = tokenOk(date, token);
  const report = ok ? await loadPending(date).catch(() => null) : null;
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-4">Approve news report</h1>
      {!report ? (
        <p style={{ color: 'var(--text-muted)' }}>This link is invalid, or there is no pending report for that date.</p>
      ) : (
        <>
          <p className="mb-6" style={{ color: 'var(--text-muted)' }}>
            {report.stories.length} stories dated {date}. Approving adds them to the homepage Latest News and the news calendar.
          </p>
          <div className="space-y-3 mb-8">
            {report.stories.map((s, i) => (
              <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <p className="text-xs font-bold mb-1" style={{ color: 'var(--accent-gold)' }}>{s.ticker}</p>
                <p className="font-bold mb-1">{s.headline}</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.body}</p>
              </div>
            ))}
          </div>
          <ApproveButton date={date} token={token} />
        </>
      )}
    </div>
  );
}
