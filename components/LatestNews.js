'use client';

import { useState, useEffect } from 'react';

const TAG_COLORS = {
  STRC:       '#4ade80',
  SATA:       '#3b82f6',
  BMNP:       '#fde047',
  CHAD:       '#7f1d1d',
  MORE:       '#a855f7',
  Metaplanet: '#7dd3fc',
  Market:     '#9ca3af',
};

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function LatestNews() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Homepage shows only the last 7 days; older stories live in the news calendar.
    fetch('/api/news?days=7')
      .then(r => r.json())
      .then(data => setItems([...data].sort((a, b) => b.date.localeCompare(a.date))))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) return null;

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold mb-2"><a href="/news" style={{ color: 'inherit', textDecoration: 'none' }}>Latest News</a></h2>
      <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>The last 7 days. <a href="/news" style={{ color: 'var(--accent-gold)' }}>Older news is in the news calendar →</a></p>
      {items.length === 0 && (
        <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>No new company news in the last 7 days.</p>
      )}
      <div className="space-y-4">
        {items.map(item => {
          const tc = TAG_COLORS[item.tag] || TAG_COLORS.Market;
          const content = (
            <div
              className="card p-5 rounded-xl transition-colors"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span style={{ color: tc, fontSize: '11px', fontWeight: '700' }}>
                  {item.tag}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(item.date)}</span>
              </div>
              <p className="font-bold text-base mb-2" style={{ color: 'var(--text-primary)', lineHeight: '1.4' }}>{item.headline}</p>
              {item.description && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{item.description}</p>
              )}
              {item.url && (
                <p className="text-xs mt-3" style={{ color: 'var(--accent-gold)' }}>Read article →</p>
              )}
            </div>
          );

          return item.url ? (
            <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
              {content}
            </a>
          ) : (
            <div key={item.id}>{content}</div>
          );
        })}
      </div>
      <p className="mt-5 text-sm"><a href="/news" style={{ color: 'var(--accent-gold)' }}>Browse older news in the calendar →</a></p>
    </section>
  );
}
