import { useEffect, useState } from 'react';
import { marketingApi } from './api';

interface Signal {
  source: string;
  url: string;
  title: string;
  summary?: string;
  publishedAt: string;
  engagement?: { upvotes?: number; comments?: number };
}

export function SignalFeed() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await marketingApi.signals();
      setSignals(data.signals || []);
      setLastScan(data.lastScanAt);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function trigger(kind: 'scan' | 'synth') {
    setBusy(kind);
    try {
      if (kind === 'scan') {
        await marketingApi.scanNow();
        await load();
      } else {
        const res = await marketingApi.synthesizeNow();
        if (res.skipped) setError(`Agent skipped: ${res.reason}`);
        else setError(null);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <p style={{ color: 'var(--muted)', fontSize: 13, flex: 1 }}>
          {lastScan ? `Last scan: ${new Date(lastScan).toLocaleString()}` : 'No scan yet.'}
          {' · '}
          {signals.length} signals
        </p>
        <button type="button" onClick={() => trigger('scan')} disabled={busy !== null} style={secondaryBtn}>
          {busy === 'scan' ? 'Scanning…' : 'Scan now'}
        </button>
        <button type="button" onClick={() => trigger('synth')} disabled={busy !== null} style={primaryBtn}>
          {busy === 'synth' ? 'Drafting…' : "Draft today's pack"}
        </button>
      </div>

      {loading && <p style={{ color: 'var(--muted)' }}>Loading signals…</p>}
      {error && <p style={{ color: '#e37' }}>{error}</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {signals.map((s, i) => (
          <a className="hub-interactive-card" key={`${s.url}-${i}`} href={s.url} target="_blank" rel="noreferrer" style={cardStyle}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.05em' }}>{s.source}</span>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                {new Date(s.publishedAt).toLocaleDateString()}
                {s.engagement?.upvotes ? ` · ↑${s.engagement.upvotes}` : ''}
              </span>
            </header>
            <p style={{ fontSize: 14, color: 'var(--ink)', margin: '4px 0 6px', fontWeight: 500 }}>{s.title}</p>
            {s.summary && <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: 0, lineHeight: 1.5 }}>{s.summary.slice(0, 200)}…</p>}
          </a>
        ))}
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  display: 'block',
  padding: 14,
  background: 'var(--glass)',
  border: '1px solid var(--glass-border)',
  borderRadius: 6,
  color: 'inherit',
  textDecoration: 'none',
};

const primaryBtn: React.CSSProperties = {
  padding: '8px 16px',
  background: 'var(--gold)',
  color: 'var(--dark)',
  border: 'none',
  borderRadius: 4,
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
  cursor: 'pointer',
};

const secondaryBtn: React.CSSProperties = {
  padding: '8px 16px',
  background: 'transparent',
  color: 'var(--ink-soft)',
  border: '1px solid var(--glass-border)',
  borderRadius: 4,
  fontSize: 12,
  cursor: 'pointer',
};
