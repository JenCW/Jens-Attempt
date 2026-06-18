import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { salesApi } from "@/lib/sales-api";
import { Reveal } from "@/components/sales/Reveal";

// Ported 1:1 from hub/sales-agent/src/pages/Analytics.tsx.

type Range = "7d" | "30d" | "90d";

interface Summary {
  outreachSent: number;
  replies: number;
  replyRate: number;
  meetingsBooked: number;
}

interface MarketStats {
  market: string;
  prospectsFound: number;
  outreachSent: number;
  replies: number;
  replyRate: number;
}

interface ByStatus {
  drafted: number;
  pending: number;
  approvedPendingSend: number;
  sent: number;
  replied: number;
  closedWon: number;
  closedLost: number;
}

interface TopOutreach {
  businessName: string;
  subject: string;
  sentAt: string;
}

interface AnalyticsData {
  summary: Summary;
  byMarket: MarketStats[];
  byStatus: ByStatus;
  topOutreach: TopOutreach[];
}

function MetricCard({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="metric-card">
      <div className="metric-value">{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

export default function SalesAnalytics() {
  const [range, setRange] = useState<Range>("30d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    salesApi<AnalyticsData>(`/analytics?range=${range}`)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [range]);

  return (
    <div className="bf-agent-skin">
      <div className="page">
        <motion.div
          className="page-header"
          style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <h1 className="page-headline">Analytics</h1>
            <p className="page-subhead">Outreach performance across SoCal markets.</p>
          </div>
          <div className="range-tabs">
            {(["7d", "30d", "90d"] as Range[]).map((r) => (
              <button key={r} className={`range-tab ${range === r ? "active" : ""}`} onClick={() => setRange(r)}>
                {r}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="section">
          {loading ? (
            <div className="grid-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="metric-card">
                  <div className="skeleton" style={{ height: 40, width: "60%", marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 10, width: "80%" }} />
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
              <MetricCard value={data?.summary.outreachSent ?? 0} label="Outreach Sent" />
              <MetricCard value={data?.summary.replies ?? 0} label="Replies" />
              <MetricCard value={`${data?.summary.replyRate ?? 0}%`} label="Reply Rate" />
              <MetricCard value={data?.summary.meetingsBooked ?? 0} label="Meetings Booked" />
            </motion.div>
          )}
        </div>

        <Reveal>
          <div className="section">
            <div className="section-title">By Market</div>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Market</th>
                    <th>Prospects</th>
                    <th>Sent</th>
                    <th>Replies</th>
                    <th>Reply Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? [1, 2, 3, 4].map((i) => (
                        <tr key={i}>
                          {[...Array(5)].map((_, j) => (
                            <td key={j}>
                              <div className="skeleton" style={{ height: 12, width: "60%" }} />
                            </td>
                          ))}
                        </tr>
                      ))
                    : (data?.byMarket ?? []).map((m) => (
                        <tr key={m.market}>
                          <td style={{ fontWeight: 600 }}>{m.market}</td>
                          <td>{m.prospectsFound}</td>
                          <td>{m.outreachSent}</td>
                          <td>{m.replies}</td>
                          <td style={{ fontWeight: 700 }}>{m.replyRate}%</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        <div className="grid-2">
          <Reveal variant="reveal-left">
            <div className="section">
              <div className="section-title">By Stage</div>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3].map((i) => (
                        <tr key={i}>
                          <td><div className="skeleton" style={{ height: 12, width: "60%" }} /></td>
                          <td><div className="skeleton" style={{ height: 12, width: "30%" }} /></td>
                        </tr>
                      ))
                    ) : (
                      <>
                        <tr><td>Drafted</td><td style={{ fontWeight: 700 }}>{data?.byStatus.drafted ?? 0}</td></tr>
                        <tr><td>Pending</td><td style={{ fontWeight: 700 }}>{data?.byStatus.pending ?? 0}</td></tr>
                        <tr><td>Approved</td><td style={{ fontWeight: 700 }}>{data?.byStatus.approvedPendingSend ?? 0}</td></tr>
                        <tr><td>Sent</td><td style={{ fontWeight: 700 }}>{data?.byStatus.sent ?? 0}</td></tr>
                        <tr><td>Replied</td><td style={{ fontWeight: 700 }}>{data?.byStatus.replied ?? 0}</td></tr>
                        <tr><td>Closed Won</td><td style={{ fontWeight: 700 }}>{data?.byStatus.closedWon ?? 0}</td></tr>
                        <tr><td>Closed Lost</td><td style={{ fontWeight: 700 }}>{data?.byStatus.closedLost ?? 0}</td></tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <Reveal variant="reveal-right">
            <div className="section">
              <div className="section-title">Recent Sent Outreach</div>
              {loading ? (
                <div className="card">
                  <div className="skeleton" style={{ height: 14, width: "60%", marginBottom: 12 }} />
                  <div className="skeleton" style={{ height: 14, width: "80%" }} />
                </div>
              ) : data?.topOutreach?.length ? (
                <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                  <table className="analytics-table">
                    <tbody>
                      {data.topOutreach.map((o, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{o.businessName}</td>
                          <td style={{ color: "var(--gray-500)" }}>{o.subject}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-title">No outreach sent yet.</div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
