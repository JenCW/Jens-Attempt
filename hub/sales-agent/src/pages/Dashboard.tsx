import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, CheckSquare, Flame, Send } from 'lucide-react';
import { api } from '../lib/api';
import { AgentActivityFeed, type AgentActivity } from '../components/AgentActivityFeed';

interface Kpi {
  count: number;
  label: string;
  trend: string;
}

interface KPIData {
  pipeline: Kpi;
  awaitingApproval: Kpi;
  hotLeads: Kpi;
  sentThisWeek: Kpi;
  dataSource?: string;
}

interface AgentsStatusResponse {
  activities: AgentActivity[];
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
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
      <div className="skeleton" style={{ height: 10, width: '50%' }} />
    </div>
  );
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api<KPIData>('/kpis').catch(() => null),
      api<AgentsStatusResponse>('/agents/status').catch(() => ({ activities: [] })),
      api<{ pending: number }>('/notifications/pending-count').catch(() => ({ pending: 0 })),
    ]).then(([kpiData, agentData, pendingData]) => {
      setKpis(kpiData);
      setActivities(agentData.activities ?? []);
      setPendingCount(pendingData.pending ?? 0);
      setLoading(false);
    });
  }, []);

  const cards: Array<{ key: keyof Omit<KPIData, 'dataSource'>; Icon: typeof Users }> = [
    { key: 'pipeline', Icon: Users },
    { key: 'awaitingApproval', Icon: CheckSquare },
    { key: 'hotLeads', Icon: Flame },
    { key: 'sentThisWeek', Icon: Send },
  ];

  return (
    <div className="page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="page-headline">Sales OS</h1>
        <p className="page-subhead">Today's pipeline. Agent status. Outreach pulse.</p>
      </motion.div>

      {/* KPI Cards */}
      <div className="section">
        <div className="section-title">Pipeline KPIs</div>
        {loading ? (
          <div className="grid-4">
            {cards.map((c) => <SkeletonCard key={c.key} />)}
          </div>
        ) : (
          <motion.div
            className="grid-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {cards.map(({ key, Icon }) => {
              const data = kpis?.[key];
              return (
                <motion.div key={key} variants={itemVariants} className="kpi-card">
                  <div className="kpi-platform">
                    <Icon size={12} />
                    {data?.label ?? key}
                  </div>
                  <div className="kpi-value">{data?.count?.toLocaleString() ?? '—'}</div>
                  {data?.trend && (
                    <div className="kpi-label">
                      <span className={`kpi-trend ${data.trend.startsWith('+') ? 'up' : 'down'}`}>
                        {data.trend}
                      </span>
                    </div>
                  )}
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
            <div
              style={{
                fontSize: 'var(--text-5xl)',
                fontWeight: 800,
                letterSpacing: '-0.04em',
                lineHeight: 1,
              }}
            >
              {pendingCount}
            </div>
            <div
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--gray-500)',
                marginTop: 'var(--space-1)',
              }}
            >
              outreach drafts awaiting your approval
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
