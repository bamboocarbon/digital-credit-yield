'use client';
import { useState, useMemo } from 'react';

const TAG = { STRC: '#4ade80', SATA: '#3b82f6', BMNP: '#fde047', CHAD: '#b91c1c', MORE: '#a855f7', Metaplanet: '#7dd3fc', Market: '#9ca3af' };
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function NewsCalendar({ items }) {
  const byDate = useMemo(() => {
    const m = {};
    for (const i of items) (m[i.date] ||= []).push(i);
    return m;
  }, [items]);
  const latest = items[0]?.date || new Date().toISOString().slice(0, 10);
  const [ym, setYm] = useState(latest.slice(0, 7));
  const [sel, setSel] = useState(latest);
  const months = useMemo(() => {
    const keys = [...new Set([...Object.keys(byDate).map(d => d.slice(0, 7)), latest.slice(0, 7)])].sort();
    const out = []; let [y, m] = keys[0].split('-').map(Number);
    const [ey, em] = keys[keys.length - 1].split('-').map(Number);
    while (y < ey || (y === ey && m <= em)) { out.push(`${y}-${String(m).padStart(2, '0')}`); if (++m > 12) { m = 1; y++; } }
    return out;
  }, [byDate, latest]);
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, k) => `${ym}-${String(k + 1).padStart(2, '0')}`)];
  const idx = months.indexOf(ym);
  const title = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const shown = byDate[sel] || [];
  const nav = { background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setYm(months[idx - 1])} disabled={idx <= 0} className="px-3 py-1 rounded" style={{ ...nav, opacity: idx <= 0 ? 0.3 : 1 }} aria-label="Previous month">‹</button>
        <h2 className="text-lg font-bold">{title}</h2>
        <button onClick={() => setYm(months[idx + 1])} disabled={idx >= months.length - 1} className="px-3 py-1 rounded" style={{ ...nav, opacity: idx >= months.length - 1 ? 0.3 : 1 }} aria-label="Next month">›</button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mb-3 text-xs" style={{ color: 'var(--text-muted)' }}>
        {[...Object.keys(TAG).filter(t => t !== 'Market' || items.some(i => i.tag === 'Market')), ...new Set(items.map(i => i.tag).filter(t => !(t in TAG)))].map(t => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <i style={{ width: 9, height: 9, borderRadius: 5, background: TAG[t] || TAG.Market }} />{t}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-8">
        {DOW.map(d => <div key={d} className="text-xs py-1" style={{ color: 'var(--text-muted)' }}>{d}</div>)}
        {cells.map((d, k) => {
          if (!d) return <div key={k} />;
          const has = byDate[d];
          return (
            <button key={d} onClick={() => setSel(d)} className="rounded-lg py-2 min-h-[3.75rem] flex flex-col items-center justify-start"
              style={{ background: 'var(--bg-card)', border: `1px solid ${d === sel ? 'var(--accent-gold)' : 'var(--border)'}`, color: has ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              <span className="text-sm">{Number(d.slice(8))}</span>
              {has && (
                <span className="grid grid-cols-2 gap-x-1 justify-items-center leading-tight mt-1">
                  {[...new Set(has.map(i => i.tag))].map(t => (
                    <b key={t} style={{ color: TAG[t] || TAG.Market, fontSize: 'clamp(7px, 1.9vw, 10px)', fontWeight: 700, letterSpacing: '0.02em' }}>
                      {t === 'Metaplanet' ? 'META' : t}
                    </b>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <h2 className="text-xl font-bold mb-4">{new Date(sel + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
      {shown.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No news recorded for this day.</p> : (
        <div className="space-y-4">
          {shown.map(i => (
            <div key={i.id} className="p-5 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <span style={{ color: TAG[i.tag] || TAG.Market, fontSize: 11, fontWeight: 700 }}>{i.tag}</span>
              <p className="font-bold mt-1 mb-2">{i.headline}</p>
              {i.description && <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{i.description}</p>}
              {i.url && <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-xs mt-3 inline-block" style={{ color: 'var(--accent-gold)' }}>Source →</a>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
