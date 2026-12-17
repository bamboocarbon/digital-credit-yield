'use client';
import { useState } from 'react';

export default function ApproveButton({ date, token }) {
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  async function approve() {
    setState('busy');
    try {
      const r = await fetch('/api/news/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, token }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed');
      setMsg(`Published ${d.published} stories (${d.added} new). The homepage updates within a minute.`);
      setState('done');
    } catch (e) { setMsg(e.message); setState('error'); }
  }
  return (
    <div>
      <button onClick={approve} disabled={state === 'busy' || state === 'done'}
        className="px-6 py-3 rounded-lg font-bold" style={{ background: 'var(--accent-gold)', color: '#0a0f1e', opacity: state === 'done' ? 0.5 : 1 }}>
        {state === 'busy' ? 'Publishing…' : state === 'done' ? 'Published' : 'Approve and publish'}
      </button>
      {msg && <p className="mt-4 text-sm" style={{ color: state === 'error' ? '#f87171' : 'var(--text-muted)' }}>{msg}</p>}
    </div>
  );
}
