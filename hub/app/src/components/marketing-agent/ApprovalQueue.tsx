import { useEffect, useState } from 'react';
import { marketingApi } from './api';

interface Draft {
  id: string;
  platform: string;
  content: string;
  title?: string;
  excerpt?: string;
  hashtags?: string[];
  tags?: string[];
  status: string;
  createdAt: string;
  scheduledAt?: string | null;
  scheduledFor?: string | null;
  source?: string;
  angle?: { headline?: string };
}

export function ApprovalQueue() {
  const [posts, setPosts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await marketingApi.queue();
      const items = Array.isArray(data.queue) ? data.queue : Array.isArray(data.posts) ? data.posts : [];
      setPosts(items.filter((p: Draft) => p.status === 'pending' || p.status === 'draft'));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handle(action: 'approve' | 'reject', id: string) {
    setBusy(id);
    try {
      if (action === 'approve') await marketingApi.approve(id);
      else await marketingApi.reject(id);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading queue…</p>;
  if (error) return <p style={{ color: '#e37' }}>Error: {error}</p>;
  if (posts.length === 0) return <p style={{ color: 'var(--muted)' }}>No drafts pending.</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {posts.map((p) => (
        <article className="hub-interactive-card" key={p.id} style={cardStyle}>
          <div style={rowStyle}>
            <div style={{ minWidth: 0 }}>
              <header style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                <span style={badgeStyle(p.platform)}>{p.platform}</span>
                <span style={statusChipStyle(p.status)}>{p.status}</span>
                <span style={metaChipStyle}>{p.source || 'manual'}</span>
                <span style={metaChipStyle}>{new Date(p.scheduledAt || p.scheduledFor || p.createdAt).toLocaleString()}</span>
              </header>
              {p.title && <h3 style={{ fontSize: 15, margin: '0 0 4px', color: 'var(--ink)' }}>{p.title}</h3>}
              {p.angle?.headline && (
                <p style={{ fontSize: 12, color: 'var(--gold)', margin: '0 0 6px', fontStyle: 'italic' }}>
                  Angle: {p.angle.headline}
                </p>
              )}
              <p style={summaryStyle}>{summarizePost(p)}</p>
              {(p.tags?.length || p.hashtags?.length) && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {[...(p.tags || []), ...(p.hashtags || [])].slice(0, 6).map((t) => (
                    <span key={t} style={tagStyle}>{t}</span>
                  ))}
                </div>
              )}
            </div>
            <footer style={{ display: 'flex', gap: 8, alignSelf: 'center' }}>
              <button type="button" disabled={busy === p.id} onClick={() => handle('reject', p.id)} style={rejectStyle}>
                Reject
              </button>
            <button type="button" disabled={busy === p.id} onClick={() => handle('approve', p.id)} style={approveStyle}>
              {busy === p.id ? '…' : 'Approve'}
            </button>
            </footer>
          </div>
        </article>
      ))}
    </div>
  );
}

function summarizePost(post: Draft): string {
  const text = post.excerpt || post.content || '';
  const compact = text.replace(/\s+/g, ' ').trim();
  return compact.length > 220 ? `${compact.slice(0, 217)}...` : compact;
}

const cardStyle: React.CSSProperties = {
  background: 'var(--glass-2)',
  border: '1px solid var(--glass-border)',
  borderRadius: 8,
  padding: 12,
};

const rowStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: 12,
};

const badgeStyle = (platform: string): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 3,
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  background: platform === 'blog' ? 'var(--gold-dim)' : 'var(--glass)',
  color: platform === 'blog' ? 'var(--gold)' : 'var(--ink-soft)',
});

const statusChipStyle = (status: string): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  border: '1px solid rgba(255,255,255,0.18)',
  color: status === 'pending' ? '#f6d365' : '#9ad0ff',
  background: status === 'pending' ? 'rgba(246,211,101,0.15)' : 'rgba(154,208,255,0.14)',
});

const metaChipStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 10,
  fontWeight: 500,
  letterSpacing: '0.03em',
  color: 'var(--muted)',
  background: 'var(--glass)',
};

const summaryStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 13,
  lineHeight: 1.45,
  color: 'var(--ink-soft)',
};

const tagStyle: React.CSSProperties = {
  fontSize: 10,
  padding: '2px 8px',
  background: 'var(--glass)',
  borderRadius: 3,
  color: 'var(--ink-soft)',
};

const approveStyle: React.CSSProperties = {
  padding: '8px 12px',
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

const rejectStyle: React.CSSProperties = {
  padding: '8px 12px',
  background: 'transparent',
  color: '#e37',
  border: '1px solid rgba(227,55,85,0.3)',
  borderRadius: 4,
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
  cursor: 'pointer',
};
