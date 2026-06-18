import { useState } from 'react';
import { marketingApi } from './api';

export function YouTubeInput() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!url.trim()) {
      setError('Paste a YouTube URL.');
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const data = await marketingApi.submitYouTube(url.trim());
      setResult(`Drafted ${data.drafts?.length || 0} posts from video ${data.videoId}. Check the queue.`);
      setUrl('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12 }}>
        Paste a YouTube URL. The agent pulls the transcript and drafts a three-part pack riffing on it in your voice.
      </p>
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://www.youtube.com/watch?v=…"
        style={inputStyle}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button type="button" onClick={submit} disabled={busy} style={primaryBtn}>
          {busy ? 'Fetching + drafting…' : 'Generate drafts'}
        </button>
      </div>
      {result && <p style={{ color: 'var(--gold)', marginTop: 12 }}>{result}</p>}
      {error && <p style={{ color: '#e37', marginTop: 12 }}>{error}</p>}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  background: 'var(--dark)',
  border: '1px solid var(--glass-border)',
  borderRadius: 4,
  color: 'var(--ink)',
  fontSize: 14,
  fontFamily: 'inherit',
};

const primaryBtn: React.CSSProperties = {
  padding: '10px 20px',
  background: 'var(--gold)',
  color: 'var(--dark)',
  border: 'none',
  borderRadius: 4,
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
  cursor: 'pointer',
};
