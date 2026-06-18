import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Linkedin, Twitter, Instagram, Facebook } from 'lucide-react';
import { api } from '../lib/api';
import { AgentActivityFeed, type AgentActivity } from '../components/AgentActivityFeed';

interface PlatformKPI {
  followers: number;
  engagementRate: number;
  postsThisWeek: number;
  trend: string;
}

interface KPIData {
  linkedin: PlatformKPI;
  twitter: PlatformKPI;
  instagram: PlatformKPI;
  facebook: PlatformKPI;
  dataSource?: string;
}

interface AgentsStatusResponse {
  activities: AgentActivity[];
}

interface QueueSummary {
  pending: number;
  scheduledToday: number;
}

const PLATFORM_ICONS = {
  linkedin: Linkedin,
  twitter: Twitter,
  instagram: Instagram,
  facebook: Facebook,
};

const PLATFORM_LABELS = {
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  instagram: 'Instagram',
  facebook: 'Facebook',
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

function SkeletonCard() {
  return (
    <div className="kpi-card">
      <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 32, width: '40%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 10, width: '30%', marginBottom: 20 }} />
      <div className="skeleton" style={{ height: 10, width: '80%' }} />
    </div>
  );
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [queue, setQueue] = useState<QueueSummary>({ pending: 0, scheduledToday: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api<KPIData>('/kpis').catch(() => null),
      api<AgentsStatusResponse>('/agents/status').catch(() => ({ activities: [] })),
      api<{ queue: Array<{ status: string; scheduledAt: string }> }>('/queue').catch(() => ({ queue: [] })),
    ]).then(([kpiData, agentData, queueData]) => {
      setKpis(kpiData);
      setActivities(agentData.activities ?? []);

      const today = new Date().toDateString();
      const pending = queueData.queue.filter((p) => p.status === 'pending' || p.status === 'draft').length;
      const scheduledToday = queueData.queue.filter(
        (p) =>
          (p.status === 'approved' || p.status === 'approved-pending-publish') &&
          new Date((p as { scheduledAt?: string; scheduledFor?: string }).scheduledAt || (p as { scheduledAt?: string; scheduledFor?: string }).scheduledFor || '').toDateString() === today
      ).length;
      setQueue({ pending, scheduledToday });
      setLoading(false);
    });
  }, []);

  const platforms = ['linkedin', 'twitter', 'instagram', 'facebook'] as const;

  return (
    <div className="page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="page-headline">Marketing OS</h1>
        <p className="page-subhead">Today's performance. Agent status. Platform pulse.</p>
      </motion.div>

      {/* KPI Cards */}
      <div className="section">
        <div className="section-title">Platform KPIs</div>
        {loading ? (
          <div className="grid-4">
            {platforms.map((p) => <SkeletonCard key={p} />)}
          </div>
        ) : (
          <motion.div
            className="grid-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {platforms.map((platform) => {
              const Icon = PLATFORM_ICONS[platform];
              const data = kpis?.[platform];
              const trendUp = data?.trend?.startsWith('+') ?? true;

              return (
                <motion.div key={platform} variants={itemVariants} className="kpi-card">
                  <div className="kpi-platform">
                    <Icon size={12} />
                    {PLATFORM_LABELS[platform]}
                  </div>
                  <div className="kpi-value">{data?.followers.toLocaleString() ?? '—'}</div>
                  <div className="kpi-label">followers</div>
                  <div className="kpi-stats">
                    <div className="kpi-stat">
                      <span className="kpi-stat-value">{data?.engagementRate ?? '—'}%</span>
                      <span className="kpi-stat-label">eng. rate</span>
                    </div>
                    <div className="kpi-stat">
                      <span className="kpi-stat-value">{data?.postsThisWeek ?? '—'}</span>
                      <span className="kpi-stat-label">posts/wk</span>
                    </div>
                    <div className="kpi-stat">
                      <span className={`kpi-trend ${trendUp ? 'up' : 'down'}`}>
                        {trendUp ? '▲' : '▼'} {data?.trend ?? '—'}
                      </span>
                      <span className="kpi-stat-label">7d trend</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
        {kpis?.dataSource && (
          <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>
            {kpis.dataSource}
          </p>
        )}
      </div>

      {/* Agent Activity + Queue Summary */}
      <div className="grid-2">
        <motion.div
          className="section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="section-title">Agent Activity</div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-4) var(--space-5) 0' }}>
              <AgentActivityFeed items={activities} limit={5} />
            </div>
          </div>
        </motion.div>

        <motion.div
          className="section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="section-title">Queue Summary</div>
          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div>
                <div
                  style={{
                    fontSize: 'var(--text-5xl)',
                    fontWeight: 800,
                    letterSpacing: '-0.04em',
                    lineHeight: 1,
                  }}
                >
                  {queue.pending}
                </div>
                <div
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--gray-500)',
                    marginTop: 'var(--space-1)',
                  }}
                >
                  posts pending approval
                </div>
              </div>
              <div style={{ borderTop: 'var(--border)', paddingTop: 'var(--space-6)' }}>
                <div
                  style={{
                    fontSize: 'var(--text-3xl)',
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    lineHeight: 1,
                  }}
                >
                  {queue.scheduledToday}
                </div>
                <div
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--gray-500)',
                    marginTop: 'var(--space-1)',
                  }}
                >
                  scheduled today
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
