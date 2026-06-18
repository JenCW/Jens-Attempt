import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Edit2, X, ChevronDown, ChevronUp, ExternalLink, MapPin, Mail } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { api } from '../lib/api';

interface ScoreBucket {
  points: number;
  reasons: string[];
}

interface WebsiteIntel {
  url?: string;
  title?: string;
  metaDescription?: string;
  contactEmails?: string[];
  contactPhones?: string[];
  socialLinks?: string[];
  signals?: {
    positiveHits?: string[];
    negativeHits?: string[];
    hasAbout?: boolean;
    hasBlog?: boolean;
    hasCaseStudies?: boolean;
    hasContact?: boolean;
    hasPortfolio?: boolean;
    hasTeam?: boolean;
    hasTestimonials?: boolean;
  };
}

interface RawScrape {
  rating?: number;
  reviewCount?: number;
  description?: string;
  websiteIntel?: WebsiteIntel;
  [key: string]: unknown;
}

interface QueueLead {
  id: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  city?: string;
  address?: string;
  market?: string;
  source?: string;
  subject: string;
  body: string;
  linkedinConnectNote?: string;
  linkedinDm?: string;
  linkedinFollowUp?: string;
  status: 'drafted' | 'pending' | 'approved-pending-send' | 'sent' | 'closed-lost';
  score_base?: number | null;
  score_ai?: number | null;
  score_total?: number | null;
  score_confidence?: string | null;
  score_breakdown?: Record<string, ScoreBucket> | null;
  score_rationale?: string;
  likely_angle?: string;
  best_channel?: string;
  channel_readiness?: string;
  objection_risk?: string;
  qualificationReasons?: string[];
  rawScrape?: RawScrape | null;
  rationale?: string;
  personalizationPoint?: string;
  website?: string;
  createdAt: string;
}

const FEATURE_LABELS: Array<[keyof NonNullable<NonNullable<WebsiteIntel['signals']>>, string]> = [
  ['hasAbout', 'About'],
  ['hasPortfolio', 'Portfolio'],
  ['hasTestimonials', 'Testimonials'],
  ['hasCaseStudies', 'Case studies'],
  ['hasTeam', 'Team'],
  ['hasBlog', 'Blog'],
  ['hasContact', 'Contact'],
];

interface QueueResponse {
  queue: QueueLead[];
}

function websiteFromEmail(email?: string): string | null {
  if (!email) return null;
  const at = email.lastIndexOf('@');
  if (at === -1) return null;
  const domain = email.slice(at + 1).toLowerCase();
  const skip = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com', 'wixpress.com', 'sentry-next.wixpress.com'];
  if (skip.some((s) => domain.endsWith(s))) return null;
  return `https://${domain}`;
}

function googleSearchUrl(business?: string, city?: string): string {
  const q = encodeURIComponent(`${business ?? ''} ${city ?? ''}`.trim());
  return `https://www.google.com/search?q=${q}`;
}

function googleMapsUrl(business?: string, city?: string): string {
  const q = encodeURIComponent(`${business ?? ''} ${city ?? ''}`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

function QueueEnrichmentPanel({ lead }: { lead: QueueLead }) {
  const intel = lead.rawScrape?.websiteIntel;
  const signals = intel?.signals;
  const positiveHits = signals?.positiveHits || [];
  const negativeHits = signals?.negativeHits || [];
  const breakdown = lead.score_breakdown || {};
  const breakdownEntries = Object.entries(breakdown).sort(
    ([, a], [, b]) => (b?.points || 0) - (a?.points || 0)
  );
  const features = FEATURE_LABELS.map(([key, label]) => ({
    key,
    label,
    has: !!signals?.[key],
  }));

  const hasAnyEnrichment =
    lead.score_rationale ||
    lead.likely_angle ||
    lead.personalizationPoint ||
    lead.best_channel ||
    lead.channel_readiness ||
    lead.objection_risk ||
    breakdownEntries.length > 0 ||
    intel ||
    (lead.qualificationReasons?.length ?? 0) > 0;

  if (!hasAnyEnrichment) return null;

  return (
    <div className="queue-enrichment">
      <div className="queue-enrichment-meta">
        {lead.best_channel && (
          <span className="signal-chip signal-chip-feature-on"><Mail size={9} /> {lead.best_channel}</span>
        )}
        {lead.channel_readiness && (
          <span className="signal-chip">{lead.channel_readiness}</span>
        )}
        {lead.score_confidence && (
          <span className="signal-chip">confidence: {lead.score_confidence}</span>
        )}
        {lead.objection_risk && (
          <span className="signal-chip">{lead.objection_risk} risk</span>
        )}
      </div>

      {(lead.personalizationPoint || lead.likely_angle || lead.score_rationale) && (
        <div className="queue-enrichment-callouts">
          {lead.personalizationPoint && (
            <div className="enrichment-callout enrichment-callout-tight">
              <div className="enrichment-callout-label">Personalization</div>
              <div>{lead.personalizationPoint}</div>
            </div>
          )}
          {lead.likely_angle && (
            <div className="enrichment-callout enrichment-callout-tight">
              <div className="enrichment-callout-label">Likely angle</div>
              <div>{lead.likely_angle}</div>
            </div>
          )}
          {lead.score_rationale && (
            <div className="enrichment-callout enrichment-callout-tight">
              <div className="enrichment-callout-label">Why scored</div>
              <div>{lead.score_rationale}</div>
            </div>
          )}
        </div>
      )}

      {breakdownEntries.length > 0 && (
        <details className="queue-enrichment-details">
          <summary>Score breakdown — how this hit {lead.score_total ?? '—'}</summary>
          <table className="score-breakdown-table">
            <thead>
              <tr>
                <th>Bucket</th>
                <th>Points</th>
                <th>Reasons</th>
              </tr>
            </thead>
            <tbody>
              {breakdownEntries.map(([bucket, info]) => {
                const points = info?.points ?? 0;
                return (
                  <tr key={bucket}>
                    <td className="bucket-name">{bucket.replace(/_/g, ' ')}</td>
                    <td className={points >= 0 ? 'bucket-points pos' : 'bucket-points neg'}>{points}</td>
                    <td>{(info?.reasons || []).join('; ')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      )}

      {intel && (
        <details className="queue-enrichment-details">
          <summary>Scrape evidence — what we pulled from their site</summary>
          <div className="enrichment-block">
            {intel.url && (
              <div className="enrichment-row enrichment-row-meta">
                <a href={intel.url} target="_blank" rel="noreferrer">
                  {intel.url.replace(/^https?:\/\//, '').slice(0, 70)} <ExternalLink size={9} />
                </a>
              </div>
            )}
            {intel.title && <div className="enrichment-evidence-title">{intel.title}</div>}
            {intel.metaDescription && <div className="enrichment-evidence-meta">{intel.metaDescription}</div>}
            {positiveHits.length > 0 && (
              <div className="enrichment-chip-row">
                <span className="enrichment-chip-label">Positive:</span>
                {positiveHits.map((h, i) => (
                  <span key={i} className="signal-chip signal-chip-positive">{h}</span>
                ))}
              </div>
            )}
            {negativeHits.length > 0 && (
              <div className="enrichment-chip-row">
                <span className="enrichment-chip-label">Negative:</span>
                {negativeHits.map((h, i) => (
                  <span key={i} className="signal-chip signal-chip-negative">{h}</span>
                ))}
              </div>
            )}
            <div className="enrichment-chip-row">
              <span className="enrichment-chip-label">Site has:</span>
              {features.map((f) => (
                <span
                  key={f.key as string}
                  className={`signal-chip ${f.has ? 'signal-chip-feature-on' : 'signal-chip-feature-off'}`}
                >
                  {f.label}
                </span>
              ))}
            </div>
            {!!intel.socialLinks?.length && (
              <div className="enrichment-chip-row">
                <span className="enrichment-chip-label">Social:</span>
                {intel.socialLinks.map((s, i) => {
                  let host = s;
                  try {
                    host = new URL(s).hostname.replace('www.', '');
                  } catch {
                    host = s;
                  }
                  return (
                    <a key={i} href={s} target="_blank" rel="noreferrer" className="signal-chip signal-chip-link">
                      {host}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </details>
      )}

      {!!lead.qualificationReasons?.length && (
        <details className="queue-enrichment-details">
          <summary>Qualification reasons ({lead.qualificationReasons.length})</summary>
          <ul className="enrichment-list">
            {lead.qualificationReasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default function ApprovalQueue() {
  const [queue, setQueue] = useState<QueueLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    api<QueueResponse>('/queue')
      .then((data) => {
        setQueue(data.queue ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function startEdit(lead: QueueLead) {
    setEditingId(lead.id);
    setEditSubject(lead.subject);
    setEditBody(lead.body);
    setExpandedIds((prev) => new Set(prev).add(lead.id));
  }

  async function handleAction(lead: QueueLead, action: 'approve' | 'reject' | 'edit') {
    if (busyId) return;
    setBusyId(lead.id);
    const body: Record<string, string> =
      action === 'edit'
        ? { action: 'edit', subject: editSubject, body: editBody }
        : { action };
    try {
      await api(`/queue/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
    } catch {
      // proceed optimistically
    }
    setQueue((prev) => prev.filter((l) => l.id !== lead.id));
    setEditingId(null);
    setBusyId(null);
  }

  const displayQueue = queue.filter((l) => ['drafted', 'pending', 'approved-pending-send'].includes(l.status));
  const realCount = displayQueue.filter((l) => l.subject && l.body).length;
  const thinCount = displayQueue.length - realCount;

  return (
    <div className="page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="page-headline">Approval Queue</h1>
        <p className="page-subhead">
          {loading
            ? 'Loading drafts…'
            : displayQueue.length === 0
            ? 'Queue is clear. The cron will draft new outreach on its next run.'
            : `${displayQueue.length} drafts waiting${thinCount > 0 ? ` (${realCount} ready, ${thinCount} need data)` : ''}.`}
        </p>
      </motion.div>

      {loading && (
        <div className="skeleton" style={{ height: 220, borderRadius: 'var(--radius-lg)', marginBottom: 16 }} />
      )}

      <AnimatePresence initial={false}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {displayQueue.map((lead) => {
            const expanded = expandedIds.has(lead.id);
            const isEditing = editingId === lead.id;
            const isBusy = busyId === lead.id;
            const website = lead.website || websiteFromEmail(lead.contactEmail);
            const subject = lead.subject?.trim() || '(no subject)';
            const score = lead.score_total ?? lead.score_base ?? null;
            const isThin = !lead.subject || !lead.body;

            return (
              <motion.div
                key={lead.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: isBusy ? 0.5 : 1, y: 0 }}
                exit={{ opacity: 0, x: -40, transition: { duration: 0.25 } }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="queue-card"
                style={{ opacity: isThin ? 0.7 : 1 }}
              >
                {/* HEADER */}
                <div
                  className="queue-card-header"
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleExpand(lead.id)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
                        {lead.businessName}
                      </span>
                      {lead.city && (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={11} />
                          {lead.city}
                        </span>
                      )}
                      {score != null && (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>score {score}</span>
                      )}
                      {isThin && (
                        <span style={{ fontSize: 'var(--text-xs)', color: '#f59e0b', fontWeight: 600 }}>thin data</span>
                      )}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>{lead.contactEmail || 'no email'}</span>
                      {website && (
                        <a
                          href={website}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: 'var(--accent, #2BE9D9)', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                        >
                          website <ExternalLink size={10} />
                        </a>
                      )}
                      <a
                        href={googleSearchUrl(lead.businessName, lead.city)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--gray-500)', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        google <ExternalLink size={10} />
                      </a>
                      <a
                        href={googleMapsUrl(lead.businessName, lead.city)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--gray-500)', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        map <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>
                      {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
                    </span>
                    {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </div>
                </div>

                {/* SUBJECT (always visible — quick scan) */}
                <div style={{ padding: '0 var(--space-6) var(--space-3) var(--space-6)' }}>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--gray-600)' }}>
                    <span style={{ fontWeight: 700 }}>Subject: </span>
                    {subject}
                  </div>
                </div>

                {/* EXPANDED BODY */}
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className="queue-card-body" style={{ paddingTop: 0 }}>
                        <QueueEnrichmentPanel lead={lead} />

                        {isEditing ? (
                          <>
                            <input
                              type="text"
                              className="composer-textarea"
                              value={editSubject}
                              onChange={(e) => setEditSubject(e.target.value)}
                              placeholder="Subject"
                              style={{ minHeight: 'auto', marginBottom: 'var(--space-3)' }}
                              autoFocus
                            />
                            <textarea
                              className="composer-textarea"
                              value={editBody}
                              onChange={(e) => setEditBody(e.target.value)}
                              style={{ minHeight: 240 }}
                            />
                          </>
                        ) : (
                          <>
                            <div className="strategy-doc-label">Email body</div>
                            <div className="queue-card-content" style={{ marginBottom: 'var(--space-4)' }}>
                              {lead.body || '(empty)'}
                            </div>
                            {(lead.linkedinConnectNote || lead.linkedinDm || lead.linkedinFollowUp) && (
                              <div style={{ display: 'grid', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                                {lead.linkedinConnectNote && (
                                  <div>
                                    <div className="strategy-doc-label">LinkedIn connect note</div>
                                    <div className="queue-card-content">{lead.linkedinConnectNote}</div>
                                  </div>
                                )}
                                {lead.linkedinDm && (
                                  <div>
                                    <div className="strategy-doc-label">LinkedIn first DM</div>
                                    <div className="queue-card-content">{lead.linkedinDm}</div>
                                  </div>
                                )}
                                {lead.linkedinFollowUp && (
                                  <div>
                                    <div className="strategy-doc-label">LinkedIn follow-up</div>
                                    <div className="queue-card-content">{lead.linkedinFollowUp}</div>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}

                        <div className="queue-card-actions" style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                          {isEditing ? (
                            <>
                              <button
                                className="btn btn-primary"
                                disabled={isBusy}
                                onClick={() => handleAction(lead, 'edit')}
                              >
                                <Check size={14} /> Save &amp; Approve
                              </button>
                              <button
                                className="btn btn-ghost"
                                onClick={() => setEditingId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="btn btn-primary"
                                disabled={isBusy || isThin}
                                onClick={() => handleAction(lead, 'approve')}
                                title={isThin ? 'Cannot approve — subject or body is empty' : 'Approve and send'}
                              >
                                <Check size={14} /> Approve
                              </button>
                              <button
                                className="btn btn-outline"
                                disabled={isBusy}
                                onClick={() => startEdit(lead)}
                              >
                                <Edit2 size={14} /> Edit
                              </button>
                              <button
                                className="btn btn-danger-ghost"
                                disabled={isBusy}
                                onClick={() => handleAction(lead, 'reject')}
                              >
                                <X size={14} /> Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      {!loading && displayQueue.length === 0 && (
        <div
          className="empty-state"
          style={{ marginTop: 'var(--space-8)', maxWidth: 640 }}
        >
          <div className="empty-state-icon">
            <Check size={32} />
          </div>
          <div className="empty-state-title">Queue is clear.</div>
          <div className="empty-state-desc">
            The daily cron drafts fresh outreach. Trigger it manually from Render or wait for the next scheduled run.
          </div>
        </div>
      )}
    </div>
  );
}
