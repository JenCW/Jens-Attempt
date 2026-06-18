import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { api } from '../lib/api';
import { Reveal } from '../components/ui/Reveal';

interface IcpDoc {
  targetProfile: string;
  coreMessage: string;
  targetMarkets: string;
  qualificationSignals: string;
  outreachPrinciples: string;
  currentFocus: string;
  lastUpdated: string | null;
}

interface Recommendation {
  title: string;
  rationale: string;
  priority: 'high' | 'medium' | 'low';
}

export default function ICP() {
  const [icp, setIcp] = useState<IcpDoc | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('');

  useEffect(() => {
    Promise.all([
      api<IcpDoc>('/icp').catch(() => null),
      api<{ recommendations: Recommendation[] }>('/icp/recommendations').catch(() => ({
        recommendations: [],
      })),
    ]).then(([icpDoc, recs]) => {
      setIcp(icpDoc);
      setRecommendations(recs.recommendations ?? []);
      setLoading(false);
    });
  }, []);

  async function handleRunAgent() {
    setRunning(true);
    setRunStatus('Running ICP agent...');
    try {
      const result = await api<{ recommendations: Recommendation[] }>('/icp/run', {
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

  const icpFields = icp
    ? [
        { label: 'Target Profile', value: icp.targetProfile },
        { label: 'Core Message', value: icp.coreMessage },
        { label: 'Target Markets', value: icp.targetMarkets },
        { label: 'Qualification Signals', value: icp.qualificationSignals },
        { label: 'Outreach Principles', value: icp.outreachPrinciples },
        { label: 'Current Focus', value: icp.currentFocus },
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
          <h1 className="page-headline">Ideal Customer Profile</h1>
          <p className="page-subhead">Who we're going after. AI adjustments based on reply data.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
          <button
            className="btn btn-primary"
            onClick={handleRunAgent}
            disabled={running}
          >
            <Zap size={14} />
            {running ? 'Running...' : 'Run ICP Agent'}
          </button>
          {runStatus && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)' }}>{runStatus}</span>
          )}
        </div>
      </motion.div>

      <div className="strategy-layout">
        <div>
          <Reveal>
            <div className="section">
              <div className="section-title">ICP Document</div>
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
                  icpFields.map((field, i) => (
                    <div key={i} className="strategy-doc-section">
                      <div className="strategy-doc-label">{field.label}</div>
                      <div className="strategy-doc-text">{field.value}</div>
                    </div>
                  ))
                )}
                {icp?.lastUpdated && (
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--gray-400)',
                      marginTop: 'var(--space-4)',
                    }}
                  >
                    Last updated: {new Date(icp.lastUpdated).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </Reveal>
        </div>

        <div>
          <Reveal variant="reveal-right">
            <div className="section">
              <div className="section-title">AI Recommendations</div>
              {recommendations.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-10)' }}>
                  <p className="empty-state-title">No recommendations yet</p>
                  <p className="empty-state-desc">Run the ICP Agent to generate insights.</p>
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
