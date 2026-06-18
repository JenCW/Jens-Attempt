import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../lib/api';
import { Reveal } from '../components/ui/Reveal';
import { PlatformBadge } from '../components/PlatformBadge';

type Range = '7d' | '30d' | '90d';

interface AnalyticsSummary {
  totalReach: number;
  totalEngagements: number;
  followerGrowth: number;
  postsPublished: number;
}

interface PlatformStats {
  platform: string;
  posts: number;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
}

interface TopPost {
  platform: string;
  content: string;
  reach: number;
  engagements: number;
  engagementRate: number;
  publishedAt: string;
}

interface PostTypePerformance {
  type: string;
  avgEngagementRate: number;
  posts: number;
}

interface AnalyticsData {
  summary: AnalyticsSummary;
  platforms: Record<string, PlatformStats>;
  topPosts: TopPost[];
  postTypePerformance: PostTypePerformance[];
}

function MetricCard({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="metric-card">
      <div className="metric-value">{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

export default function Analytics() {
  const [range, setRange] = useState<Range>('30d');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api<AnalyticsData>(`/analytics?range=${range}`)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [range]);

  const platformKeys = data ? Object.keys(data.platforms) : [];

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
          <h1 className="page-headline">Analytics</h1>
          <p className="page-subhead">Performance across all platforms.</p>
        </div>
        <div className="range-tabs">
          {(['7d', '30d', '90d'] as Range[]).map((r) => (
            <button
              key={r}
              className={`range-tab ${range === r ? 'active' : ''}`}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="section">
        {loading ? (
          <div className="grid-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="metric-card">
                <div className="skeleton" style={{ height: 40, width: '60%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 10, width: '80%' }} />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            className="grid-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <MetricCard value={data?.summary.totalReach ?? 0} label="Total Reach" />
            <MetricCard value={data?.summary.totalEngagements ?? 0} label="Total Engagements" />
            <MetricCard
              value={`+${data?.summary.followerGrowth ?? 0}`}
              label="Follower Growth"
            />
            <MetricCard value={data?.summary.postsPublished ?? 0} label="Posts Published" />
          </motion.div>
        )}
      </div>

      {/* Per-platform table */}
      <Reveal>
        <div className="section">
          <div className="section-title">Per-Platform Breakdown</div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Posts</th>
                  <th>Reach</th>
                  <th>Likes</th>
                  <th>Comments</th>
                  <th>Shares</th>
                  <th>Eng. Rate</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [1, 2, 3, 4].map((i) => (
                      <tr key={i}>
                        {[...Array(7)].map((_, j) => (
                          <td key={j}>
                            <div className="skeleton" style={{ height: 12, width: '60%' }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : platformKeys.map((key) => {
                      const stat = data!.platforms[key];
                      return (
                        <tr key={key}>
                          <td>
                            <PlatformBadge
                              platform={key as 'linkedin' | 'twitter' | 'instagram' | 'facebook'}
                              variant="outline"
                            />
                          </td>
                          <td>{stat.posts}</td>
                          <td>{stat.reach.toLocaleString()}</td>
                          <td>{stat.likes.toLocaleString()}</td>
                          <td>{stat.comments.toLocaleString()}</td>
                          <td>{stat.shares.toLocaleString()}</td>
                          <td style={{ fontWeight: 700 }}>{stat.engagementRate}%</td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>

      {/* Strategy Performance + Top Post */}
      <div className="grid-2">
        <Reveal variant="reveal-left">
          <div className="section">
            <div className="section-title">Post Type Performance</div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Post Type</th>
                    <th>Posts</th>
                    <th>Avg Eng. Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? [1, 2, 3].map((i) => (
                        <tr key={i}>
                          {[1, 2, 3].map((j) => (
                            <td key={j}>
                              <div className="skeleton" style={{ height: 12, width: '60%' }} />
                            </td>
                          ))}
                        </tr>
                      ))
                    : (data?.postTypePerformance ?? []).map((pt, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{pt.type}</td>
                          <td>{pt.posts}</td>
                          <td style={{ fontWeight: 700 }}>{pt.avgEngagementRate}%</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        <Reveal variant="reveal-right">
          <div className="section">
            <div className="section-title">Best Performing Post</div>
            {loading ? (
              <div className="card">
                <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 60, marginBottom: 16 }} />
                <div className="skeleton" style={{ height: 10, width: '70%' }} />
              </div>
            ) : data?.topPosts?.[0] ? (
              <div className="card">
                <div style={{ marginBottom: 'var(--space-3)' }}>
                  <PlatformBadge
                    platform={data.topPosts[0].platform as 'linkedin' | 'twitter' | 'instagram' | 'facebook'}
                    variant="outline"
                  />
                </div>
                <p
                  style={{
                    fontSize: 'var(--text-sm)',
                    lineHeight: 1.6,
                    color: 'var(--black)',
                    marginBottom: 'var(--space-4)',
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {data.topPosts[0].content}
                </p>
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-5)',
                    paddingTop: 'var(--space-4)',
                    borderTop: 'var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 'var(--text-lg)' }}>
                      {data.topPosts[0].reach.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>reach</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 'var(--text-lg)' }}>
                      {data.topPosts[0].engagementRate}%
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>eng. rate</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-title">No post data yet.</div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
