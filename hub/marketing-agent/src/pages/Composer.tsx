import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Plus, Send } from 'lucide-react';
import { api } from '../lib/api';

type Platform = 'linkedin' | 'twitter' | 'instagram' | 'facebook';

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'Twitter' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
];

const CHAR_LIMITS: Record<Platform, number> = {
  linkedin: 3000,
  twitter: 280,
  instagram: 2200,
  facebook: 63206,
};

interface GenerateResponse {
  content: string;
  characterCount: number;
  platform: Platform;
}

export default function Composer() {
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [status, setStatus] = useState('');

  const limit = CHAR_LIMITS[platform];
  const charClass =
    content.length > limit ? 'over' : content.length > limit * 0.9 ? 'warning' : '';

  async function handleGenerate() {
    if (!topic.trim()) {
      setStatus('Enter a topic first.');
      return;
    }
    setGenerating(true);
    setStatus('');
    try {
      const result = await api<GenerateResponse>('/composer/generate', {
        method: 'POST',
        body: JSON.stringify({ platform, topic }),
      });
      setContent(result.content);
    } catch {
      setStatus('Generation failed. Check API connection.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleAddToQueue() {
    if (!content.trim()) {
      setStatus('Write or generate content first.');
      return;
    }
    try {
      await api('/queue/generate', {
        method: 'POST',
        body: JSON.stringify({
          platform,
          content,
          scheduledAt: scheduledDate && scheduledTime
            ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString()
            : new Date(Date.now() + 3600000).toISOString(),
        }),
      });
      setStatus('Added to approval queue.');
      setContent('');
    } catch {
      setStatus('Failed to add to queue.');
    }
  }

  async function handlePublishNow() {
    if (!content.trim()) {
      setStatus('Write or generate content first.');
      return;
    }
    try {
      const res = await api<{ message: string }>('/queue/generate', {
        method: 'POST',
        body: JSON.stringify({ platform, content, publishNow: true }),
      });
      setStatus(res.message ?? 'Post submitted.');
    } catch {
      setStatus('Failed to publish.');
    }
  }

  return (
    <div className="page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="page-headline">Compose</h1>
        <p className="page-subhead">Write or generate a post for any platform.</p>
      </motion.div>

      <motion.div
        className="composer-layout"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Main composer */}
        <div>
          {/* Platform tabs */}
          <div className="composer-platform-tabs">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                className={`composer-tab ${platform === p.id ? 'active' : ''}`}
                onClick={() => setPlatform(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Textarea */}
          <textarea
            className="composer-textarea"
            placeholder={`Write as Jennifer — direct, no agency-speak, no "leverage" or "synergy". Speak to custom home builders building $5M+ homes.`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ minHeight: 280 }}
          />
          <div className={`char-count ${charClass}`}>
            {content.length.toLocaleString()} / {limit.toLocaleString()}
          </div>

          {/* Schedule */}
          <div
            style={{
              marginTop: 'var(--space-5)',
              display: 'flex',
              gap: 'var(--space-3)',
              alignItems: 'center',
            }}
          >
            <label
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--gray-400)',
                whiteSpace: 'nowrap',
              }}
            >
              Schedule
            </label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                border: 'var(--border)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-sm)',
                color: 'var(--black)',
                background: 'var(--white)',
              }}
            />
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                border: 'var(--border)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-sm)',
                color: 'var(--black)',
                background: 'var(--white)',
              }}
            />
          </div>

          {/* Actions */}
          <div
            style={{
              marginTop: 'var(--space-5)',
              display: 'flex',
              gap: 'var(--space-3)',
              alignItems: 'center',
            }}
          >
            <button className="btn btn-primary" onClick={handleAddToQueue}>
              <Plus size={14} />
              Add to Queue
            </button>
            <button className="btn btn-outline" onClick={handlePublishNow}>
              <Send size={14} />
              Publish Now
            </button>
            {status && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)' }}>
                {status}
              </span>
            )}
          </div>
        </div>

        {/* AI Assist panel */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 'var(--space-6)' }}>
            <div
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--gray-400)',
                marginBottom: 'var(--space-4)',
              }}
            >
              AI Assist
            </div>
            <div style={{ marginBottom: 'var(--space-3)' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600,
                  color: 'var(--gray-500)',
                  marginBottom: 'var(--space-2)',
                }}
              >
                Topic or prompt
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Why custom home builders shouldn't skip pre-construction planning"
                style={{
                  width: '100%',
                  padding: 'var(--space-3)',
                  border: 'var(--border)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--text-sm)',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  minHeight: 80,
                  fontFamily: 'inherit',
                  color: 'var(--black)',
                  background: 'var(--white)',
                }}
              />
            </div>
            <button
              className="btn btn-primary w-full"
              onClick={handleGenerate}
              disabled={generating}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Sparkles size={14} />
              {generating ? 'Generating...' : 'Generate Draft'}
            </button>

            <div className="divider" />

            <div
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--gray-400)',
                lineHeight: 1.5,
              }}
            >
              <strong style={{ color: 'var(--gray-600)' }}>Voice reminder:</strong> Write as Jennifer
              — direct, no agency-speak, no "leverage" or "synergy". Posts should sound like a
              founder, not a brand account.
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
