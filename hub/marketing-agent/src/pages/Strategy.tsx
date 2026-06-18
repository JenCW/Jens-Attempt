import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import { Reveal } from '../components/ui/Reveal';

interface StrategyDoc {
  targetAudience: string;
  coreMessage: string;
  weeklyCadence: string;
  platformPriority: string;
  currentFocus: string;
  lastUpdated: string;
}

interface Recommendation {
  title: string;
  rationale: string;
  priority: 'high' | 'medium' | 'low';
}

function SparkLine({ data }: { data: number[] }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const MOCK_TRENDS: Record<string, number[]> = {
  LinkedIn: [2.1, 2.4, 3.0, 2.8, 3.2, 3.5, 3.2],
  Twitter: [1.5, 1.7, 1.6, 1.9, 2.0, 1.8, 1.8],
  Instagram: [3.8, 4.0, 4.2, 3.9, 4.1, 4.3, 4.1],
  Facebook: [2.1, 2.2, 2.0, 2.3, 2.1, 2.4, 2.3],
};

export default function Strategy() {
  const [strategy, setStrategy] = useState<StrategyDoc | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('');

  useEffect(() => {
    Promise.all([
      api<StrategyDoc>('/strategy').catch(() => null),
      api<{ recommendations: Recommendation[] }>('/strategy/recommendations').catch(() => ({
        recommendations: [],
      })),
    ]).then(([strat, recs]) => {
      setStrategy(strat);
      setRecommendations(recs.recommendations ?? []);
      setLoading(false);
    });
  }, []);

  async function handleRunAgent() {
    setRunning(true);
    setRunStatus('Running strategy agent...');
    try {
      const result = await api<{ recommendations: Recommendation[] }>('/strategy/run', {
        method: 'POST',
      });
      setRecommendations(result.recommendations ?? []);
      setRunStatus('Agent complete — recommendations updated.');
    } catch {
      setRunStatus('Agent run failed. Check API connection.');
    } finally {
      setRunning(false);
      setTimeout(() => setRunStatus(''), 4000);
    }
  }

  const strategyFields = strategy
    ? [
        { label: 'Target Audience', value: strategy.targetAudience },
        { label: 'Core Message', value: strategy.coreMessage },
        { label: 'Weekly Cadence', value: strategy.weeklyCadence },
        { label: 'Platform Priority', value: strategy.platformPriority },
        { label: 'Current Focus', value: strategy.currentFocus },
      ]
    : [];

  return (
    <div className="page">
      <motion.div
        className="page-header"
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div>
          <h1 className="page-headline">Marketing Strategy</h1>
          <p className="page-subhead">Directional framework + AI-powered adjustments.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
          <button
            className="btn btn-primary"
            onClick={handleRunAgent}
            disabled={running}
          >
            <Zap size={14} />
            {running ? 'Running...' : 'Run Strategy Agent'}
          </button>
          {runStatus && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)' }}>{runStatus}</span>
          )}
        </div>
      </motion.div>

      <div className="strategy-layout">
        {/* Left: Strategy Document */}
        <div>
          <Reveal>
            <div className="section">
              <div className="section-title">Strategy Document</div>
              <div className="card">
                {loading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i}>
                        <div className="skeleton" style={{ height: 10, width: '25%', marginBottom: 8 }} />
                        <div className="skeleton" style={{ height: 14, width: '85%' }} />
                      </div>
                    ))}
                  </div>
                ) : (
                  strategyFields.map((field, i) => (
                    <div key={i} className="strategy-doc-section">
                      <div className="strategy-doc-label">{field.label}</div>
                      <div className="strategy-doc-text">{field.value}</div>
                    </div>
                  ))
                )}
                {strategy?.lastUpdated && (
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--gray-400)',
                      marginTop: 'var(--space-4)',
                    }}
                  >
                    Last updated: {new Date(strategy.lastUpdated).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          {/* Sparklines */}
          <Reveal delay="1">
            <div className="section">
              <div className="section-title">7-Day Engagement Trends</div>
              <div className="grid-2" style={{ gap: 'var(--space-3)' }}>
                {Object.entries(MOCK_TRENDS).map(([platform, data]) => (
                  <div key={platform} className="card card-sm">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 'var(--space-2)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 'var(--text-xs)',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          color: 'var(--gray-500)',
                        }}
                      >
                        {platform}
                      </span>
                      <TrendingUp size={12} color="var(--gray-400)" />
                    </div>
                    <SparkLine data={data} />
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--gray-400)',
                        marginTop: 4,
                      }}
                    >
                      {data[data.length - 1]}% engagement rate
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: Recommendations */}
        <div>
          <Reveal variant="reveal-right">
            <div className="section">
              <div className="section-title">AI Recommendations</div>
              {recommendations.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-10)' }}>
                  <p className="empty-state-title">No recommendations yet</p>
                  <p className="empty-state-desc">Run the Strategy Agent to generate insights.</p>
                </div>
              ) : (
                recommendations.map((rec, i) => (
                  <div key={i} className="recommendation-card">
                    <div className="recommendation-title">{rec.title}</div>
                    <div className="recommendation-rationale">{rec.rationale}</div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span className={`recommendation-priority ${rec.priority}`}>
                        {rec.priority} priority
                      </span>
                      <button className="btn btn-sm btn-outline">Apply</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
