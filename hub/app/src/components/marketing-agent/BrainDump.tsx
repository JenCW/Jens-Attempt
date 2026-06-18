import { useState } from 'react';
import { marketingApi } from './api';

export function BrainDump() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (text.trim().length < 30) {
      setError('Give me at least 30 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const data = await marketingApi.submitText(text);
      setResult(`Drafted ${data.drafts?.length || 0} posts. Check the queue.`);
      setText('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12 }}>
        Dump what you want to say. Dictate with Wispr Flow if that's faster. The agent turns it into a blog + LinkedIn + Twitter pack in your voice.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Today I'm thinking about…"
        rows={10}
        style={textareaStyle}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button type="button" onClick={submit} disabled={busy} style={primaryBtn}>
          {busy ? 'Drafting…' : 'Generate drafts'}
        </button>
        <button type="button" onClick={() => setText('')} disabled={busy} style={secondaryBtn}>Clear</button>
      </div>
      {result && <p style={{ color: 'var(--gold)', marginTop: 12 }}>{result}</p>}
      {error && <p style={{ color: '#e37', marginTop: 12 }}>{error}</p>}
    </div>
  );
}

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: 12,
  background: 'var(--dark)',
  border: '1px solid var(--glass-border)',
  borderRadius: 4,
  color: 'var(--ink)',
  fontSize: 14,
  lineHeight: 1.6,
  fontFamily: 'inherit',
  resize: 'vertical',
  minHeight: 200,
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

const secondaryBtn: React.CSSProperties = {
  padding: '10px 20px',
  background: 'transparent',
  color: 'var(--ink-soft)',
  border: '1px solid var(--glass-border)',
  borderRadius: 4,
  fontSize: 13,
  cursor: 'pointer',
};
