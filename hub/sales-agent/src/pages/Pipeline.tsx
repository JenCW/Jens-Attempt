import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  ExternalLink,
  Mail,
  Phone,
  Linkedin,
  MapPin,
  Building2,
  Globe,
  TrendingUp,
  TrendingDown,
  Check,
} from 'lucide-react';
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
  businessName?: string;
  rating?: number;
  reviewCount?: number;
  description?: string;
  address?: string;
  websiteIntel?: WebsiteIntel;
  [key: string]: unknown;
}

interface Lead {
  id: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  city: string;
  address?: string;
  market?: string;
  website?: string;
  source: string;
  status: string;
  score?: number | null;
  score_base?: number | null;
  score_ai?: number | null;
  score_total?: number | null;
  score_confidence?: string | null;
  score_breakdown?: Record<string, ScoreBucket> | null;
  score_rationale?: string;
  likely_angle?: string;
  objection_risk?: string;
  best_channel?: string;
  channel_readiness?: string;
  qualificationReasons?: string[];
  rawScrape?: RawScrape | null;
  reply_status?: string | null;
  reply_intent?: string | null;
  meeting_booked_at?: string | null;
  booking_url?: string | null;
  proposal_id?: string | null;
  proposal_slug?: string | null;
  proposal_status?: string | null;
  client_id?: string | null;
  handoff_status?: string | null;
  airtable_record_id?: string | null;
  firebase_prospect_id?: string | null;
  rationale?: string;
  personalizationPoint?: string;
  subject: string;
  body: string;
  linkedinConnectNote?: string;
  linkedinDm?: string;
  linkedinFollowUp?: string;
  createdAt: string;
  approvedAt?: string | null;
  sentAt?: string | null;
}

interface PipelineResponse {
  leads: Lead[];
}

const STAGES = [
  { id: 'prospected', label: 'Prospected' },
  { id: 'enriched', label: 'Enriched' },
  { id: 'scored', label: 'Scored' },
  { id: 'drafted', label: 'Drafted' },
  { id: 'approved', label: 'Approved' },
  { id: 'sent', label: 'Sent' },
  { id: 'replied', label: 'Replied' },
  { id: 'booked', label: 'Booked' },
  { id: 'proposal-sent', label: 'Proposal Sent' },
  { id: 'signed-paid', label: 'Signed/Paid' },
  { id: 'onboarding', label: 'Onboarding' },
] as const;

type StageId = (typeof STAGES)[number]['id'];

function toLower(value: unknown) {
  return String(value || '').trim().toLowerCase();
}

function deriveStage(lead: Lead): StageId {
  const status = toLower(lead.status);
  const replyStatus = toLower(lead.reply_status);
  const proposalStatus = toLower(lead.proposal_status);
  const handoffStatus = toLower(lead.handoff_status);
  const hasScore =
    lead.score != null ||
    lead.score_base != null ||
    lead.score_ai != null ||
    lead.score_total != null;

  if (lead.client_id || handoffStatus) return 'onboarding';
  if (status === 'closed-won' || ['signed', 'paid', 'converted'].includes(proposalStatus)) return 'signed-paid';
  if (lead.proposal_id || lead.proposal_slug || proposalStatus) return 'proposal-sent';
  if (lead.meeting_booked_at || status === 'booked') return 'booked';
  if (
    replyStatus ||
    ['replied', 'objection', 'wrong person', 'wrong-person', 'referral', 'not interested', 'unsubscribed', 'bounce', 'bounced', 'out of office', 'ooo', 'hostile'].includes(status)
  ) {
    return 'replied';
  }
  if (status === 'sent' || status === 'contacted') return 'sent';
  if (status === 'approved-pending-send' || status === 'approved') return 'approved';
  if (status === 'pending' || status === 'drafted' || status === 'draft') return 'drafted';
  if (status === 'prospected' || status === 'new') return 'prospected';
  if (status === 'enriched') return 'enriched';
  if (status === 'scored' || status === 'qualified' || hasScore) return 'scored';
  return 'drafted';
}

function formatStageLabel(lead: Lead) {
  const stage = deriveStage(lead);
  return STAGES.find((item) => item.id === stage)?.label || lead.status;
}

function formatStatusSummary(lead: Lead) {
  return [lead.status, lead.reply_status, lead.proposal_status, lead.handoff_status].filter(Boolean).join(' · ');
}

function scoreTone(score: number | null | undefined): 'strong' | 'mid' | 'weak' {
  if (score == null) return 'weak';
  if (score >= 60) return 'strong';
  if (score >= 30) return 'mid';
  return 'weak';
}

function topPositiveSignal(lead: Lead): string | null {
  const hits = lead.rawScrape?.websiteIntel?.signals?.positiveHits;
  if (Array.isArray(hits) && hits.length) return hits[0];
  const breakdown = lead.score_breakdown || {};
  const icp = breakdown.icp_fit?.reasons?.[0];
  return icp || null;
}

function channelIcon(channel: string | undefined) {
  const c = (channel || '').toLowerCase();
  if (c === 'email') return Mail;
  if (c === 'linkedin') return Linkedin;
  if (c === 'phone' || c === 'sms' || c === 'voice') return Phone;
  return Building2;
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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="enrichment-section-title">{children}</div>;
}

function SlideoverContent({ selected, onClose }: { selected: Lead; onClose: () => void }) {
  const score = selected.score_total ?? selected.score ?? null;
  const tone = scoreTone(score);
  const intel = selected.rawScrape?.websiteIntel;
  const signals = intel?.signals;
  const positiveHits = signals?.positiveHits || [];
  const negativeHits = signals?.negativeHits || [];
  const breakdown = selected.score_breakdown || {};
  const breakdownEntries = Object.entries(breakdown).sort(
    ([, a], [, b]) => (b?.points || 0) - (a?.points || 0)
  );
  const features = FEATURE_LABELS.map(([key, label]) => ({
    key,
    label,
    has: !!signals?.[key],
  }));
  const ChIcon = channelIcon(selected.best_channel);

  return (
    <>
      <div className="slideover-header">
        <div>
          <div className="slideover-title">{selected.businessName}</div>
          <div className="slideover-subtitle">
            <span>{formatStageLabel(selected)}</span>
            {(selected.city || selected.market) && (
              <span className="slideover-subtitle-dot">
                <MapPin size={11} /> {selected.city || selected.market}
              </span>
            )}
            <span className="slideover-subtitle-dot">source: {selected.source}</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close pipeline details">
          <X size={16} />
        </button>
      </div>
      <div className="slideover-body">
        <div className="metric-row">
          <div className="metric-card">
            <div className="metric-label">Stage</div>
            <div className="metric-value-md">{formatStageLabel(selected)}</div>
            <div className="metric-sub">{formatStatusSummary(selected) || selected.status}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Score</div>
            <div className={`metric-value-md score-${tone}`}>{score ?? '—'}</div>
            <div className="metric-sub">
              {[
                selected.score_base != null ? `base ${selected.score_base}` : null,
                selected.score_ai != null ? `ai ${selected.score_ai}` : null,
              ].filter(Boolean).join(' · ') || 'No breakdown yet'}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Channel</div>
            <div className="metric-value-md metric-value-row">
              <ChIcon size={16} />
              {selected.best_channel || '—'}
            </div>
            <div className="metric-sub">{selected.channel_readiness || 'readiness unknown'}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Confidence</div>
            <div className="metric-value-md">{selected.score_confidence || '—'}</div>
            <div className="metric-sub">{selected.objection_risk ? `${selected.objection_risk} risk` : 'risk unknown'}</div>
          </div>
        </div>

        <section className="enrichment-section">
          <SectionTitle>Who</SectionTitle>
          <div className="enrichment-grid-2">
            <div className="enrichment-block">
              <div className="enrichment-row">
                <Building2 size={13} />
                <span>{selected.contactName || '—'}</span>
              </div>
              {selected.contactEmail && (
                <div className="enrichment-row">
                  <Mail size={13} />
                  <a href={`mailto:${selected.contactEmail}`}>{selected.contactEmail}</a>
                </div>
              )}
              {selected.contactPhone && (
                <div className="enrichment-row">
                  <Phone size={13} />
                  <span>{selected.contactPhone}</span>
                </div>
              )}
              {selected.website && (
                <div className="enrichment-row">
                  <Globe size={13} />
                  <a href={selected.website} target="_blank" rel="noreferrer">
                    {selected.website.replace(/^https?:\/\//, '').slice(0, 40)}
                    <ExternalLink size={10} style={{ marginLeft: 4 }} />
                  </a>
                </div>
              )}
            </div>
            <div className="enrichment-block">
              {selected.address && (
                <div className="enrichment-row">
                  <MapPin size={13} />
                  <span>{selected.address}</span>
                </div>
              )}
              {(selected.city || selected.market) && (
                <div className="enrichment-row">
                  <MapPin size={13} />
                  <span>{[selected.city, selected.market].filter(Boolean).join(' · ')}</span>
                </div>
              )}
              <div className="enrichment-row enrichment-row-meta">
                source: {selected.source}
              </div>
            </div>
          </div>
        </section>

        <section className="enrichment-section">
          <SectionTitle>Why this fits ICP</SectionTitle>
          {breakdownEntries.length > 0 ? (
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
                      <td className={points >= 0 ? 'bucket-points pos' : 'bucket-points neg'}>
                        {points >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {points}
                      </td>
                      <td>{(info?.reasons || []).join('; ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="enrichment-empty">No score breakdown captured yet.</div>
          )}
          {selected.likely_angle && (
            <div className="enrichment-callout">
              <div className="enrichment-callout-label">Likely angle</div>
              <div>{selected.likely_angle}</div>
            </div>
          )}
          {!!selected.qualificationReasons?.length && (
            <ul className="enrichment-list">
              {selected.qualificationReasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="enrichment-section">
          <SectionTitle>Scrape evidence</SectionTitle>
          {intel ? (
            <div className="enrichment-block">
              {intel.url && (
                <div className="enrichment-row enrichment-row-meta">
                  <Globe size={11} />
                  <a href={intel.url} target="_blank" rel="noreferrer">
                    {intel.url.replace(/^https?:\/\//, '').slice(0, 60)} <ExternalLink size={10} />
                  </a>
                </div>
              )}
              {intel.title && <div className="enrichment-evidence-title">{intel.title}</div>}
              {intel.metaDescription && (
                <div className="enrichment-evidence-meta">{intel.metaDescription}</div>
              )}
              {positiveHits.length > 0 && (
                <div className="enrichment-chip-row">
                  <span className="enrichment-chip-label">Positive signals:</span>
                  {positiveHits.map((h, i) => (
                    <span key={i} className="signal-chip signal-chip-positive">{h}</span>
                  ))}
                </div>
              )}
              {negativeHits.length > 0 && (
                <div className="enrichment-chip-row">
                  <span className="enrichment-chip-label">Negative signals:</span>
                  {negativeHits.map((h, i) => (
                    <span key={i} className="signal-chip signal-chip-negative">{h}</span>
                  ))}
                </div>
              )}
              <div className="enrichment-chip-row">
                <span className="enrichment-chip-label">Site features:</span>
                {features.map((f) => (
                  <span
                    key={f.key as string}
                    className={`signal-chip ${f.has ? 'signal-chip-feature-on' : 'signal-chip-feature-off'}`}
                  >
                    {f.has ? <Check size={9} /> : <X size={9} />} {f.label}
                  </span>
                ))}
              </div>
              {!!intel.socialLinks?.length && (
                <div className="enrichment-chip-row">
                  <span className="enrichment-chip-label">Social:</span>
                  {intel.socialLinks.map((s, i) => (
                    <a key={i} href={s} target="_blank" rel="noreferrer" className="signal-chip signal-chip-link">
                      {new URL(s).hostname.replace('www.', '')} <ExternalLink size={9} />
                    </a>
                  ))}
                </div>
              )}
              {(selected.rawScrape?.rating != null || selected.rawScrape?.reviewCount != null) && (
                <div className="enrichment-row enrichment-row-meta">
                  rating {selected.rawScrape?.rating ?? '—'} · reviews {selected.rawScrape?.reviewCount ?? '—'}
                </div>
              )}
            </div>
          ) : (
            <div className="enrichment-empty">No scrape data captured. This lead may have been promoted before enrichment was preserved.</div>
          )}
        </section>

        <section className="enrichment-section">
          <SectionTitle>Outreach</SectionTitle>
          {selected.personalizationPoint && (
            <div className="enrichment-callout">
              <div className="enrichment-callout-label">Personalization</div>
              <div>{selected.personalizationPoint}</div>
            </div>
          )}
          {selected.rationale && (
            <div className="enrichment-callout">
              <div className="enrichment-callout-label">Why this lead</div>
              <div>{selected.rationale}</div>
            </div>
          )}
          <div className="outreach-block">
            <div className="strategy-doc-label">Subject</div>
            <div className="outreach-subject">{selected.subject || '—'}</div>
          </div>
          <div className="outreach-block">
            <div className="strategy-doc-label">Body</div>
            <p className="outreach-body">{selected.body || '—'}</p>
          </div>
          {(selected.linkedinConnectNote || selected.linkedinDm || selected.linkedinFollowUp) && (
            <div className="outreach-linkedin-grid">
              {selected.linkedinConnectNote && (
                <div>
                  <div className="strategy-doc-label">LinkedIn connect note</div>
                  <p className="outreach-body">{selected.linkedinConnectNote}</p>
                </div>
              )}
              {selected.linkedinDm && (
                <div>
                  <div className="strategy-doc-label">LinkedIn first DM</div>
                  <p className="outreach-body">{selected.linkedinDm}</p>
                </div>
              )}
              {selected.linkedinFollowUp && (
                <div>
                  <div className="strategy-doc-label">LinkedIn follow-up</div>
                  <p className="outreach-body">{selected.linkedinFollowUp}</p>
                </div>
              )}
            </div>
          )}
        </section>

        {(selected.booking_url ||
          selected.meeting_booked_at ||
          selected.proposal_id ||
          selected.proposal_slug ||
          selected.client_id ||
          selected.handoff_status ||
          selected.airtable_record_id ||
          selected.firebase_prospect_id) && (
          <section className="enrichment-section">
            <SectionTitle>Pipeline state</SectionTitle>
            <div className="enrichment-block">
              {selected.meeting_booked_at && (
                <div className="enrichment-row enrichment-row-meta">
                  Meeting booked {new Date(selected.meeting_booked_at).toLocaleString()}
                </div>
              )}
              {selected.booking_url && (
                <div className="enrichment-row enrichment-row-meta">
                  Booking: <a href={selected.booking_url} target="_blank" rel="noreferrer">{selected.booking_url}</a>
                </div>
              )}
              {selected.proposal_id && <div className="enrichment-row enrichment-row-meta">Proposal ID: {selected.proposal_id}</div>}
              {selected.proposal_slug && <div className="enrichment-row enrichment-row-meta">Proposal slug: {selected.proposal_slug}</div>}
              {selected.client_id && <div className="enrichment-row enrichment-row-meta">Client ID: {selected.client_id}</div>}
              {selected.handoff_status && <div className="enrichment-row enrichment-row-meta">Handoff: {selected.handoff_status}</div>}
              {selected.airtable_record_id && <div className="enrichment-row enrichment-row-meta">Airtable: {selected.airtable_record_id}</div>}
              {selected.firebase_prospect_id && <div className="enrichment-row enrichment-row-meta">Firebase prospect: {selected.firebase_prospect_id}</div>}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export default function Pipeline() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [synthing, setSynthing] = useState(false);
  const [synthStatus, setSynthStatus] = useState('');

  useEffect(() => {
    api<PipelineResponse>('/pipeline')
      .then((data) => {
        setLeads(data.leads ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleSynthesize() {
    setSynthing(true);
    setSynthStatus('Pulling prospects and drafting outreach...');
    try {
      await api('/radar/scan', { method: 'POST' });
      await api('/radar/synthesize', { method: 'POST' });
      const refreshed = await api<PipelineResponse>('/pipeline');
      setLeads(refreshed.leads ?? []);
      setSynthStatus('Drafts added to approval queue.');
    } catch {
      setSynthStatus('Radar run failed. Check API connection.');
    } finally {
      setSynthing(false);
      setTimeout(() => setSynthStatus(''), 4000);
    }
  }

  function leadsForStage(stage: (typeof STAGES)[number]) {
    return leads.filter((l) => deriveStage(l) === stage.id);
  }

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
          <h1 className="page-headline">Pipeline</h1>
          <p className="page-subhead">Every lead, every stage. Click a card to preview the outreach.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
          <button className="btn btn-primary" onClick={handleSynthesize} disabled={synthing}>
            <Sparkles size={14} />
            {synthing ? 'Running...' : 'Run Pipeline Pulse'}
          </button>
          {synthStatus && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)' }}>{synthStatus}</span>
          )}
        </div>
      </motion.div>

      {loading ? (
        <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-lg)' }} />
      ) : (
        <motion.div
          className="pipeline-columns"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {STAGES.map((stage) => {
            const stageLeads = leadsForStage(stage);
            return (
              <div key={stage.id} className="pipeline-column">
                <div className="pipeline-column-title">
                  <span>{stage.label}</span>
                  <span>{stageLeads.length}</span>
                </div>
                {stageLeads.length === 0 ? (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-400)' }}>
                    Empty
                  </p>
                ) : (
                  stageLeads.map((lead) => {
                    const score = lead.score_total ?? lead.score ?? null;
                    const tone = scoreTone(score);
                    const topSignal = topPositiveSignal(lead);
                    const ChIcon = channelIcon(lead.best_channel);
                    return (
                      <button
                        key={lead.id}
                        className="pipeline-lead-card pipeline-lead-card-v2"
                        type="button"
                        onClick={() => setSelected(lead)}
                        aria-label={`Open pipeline details for ${lead.businessName}`}
                      >
                        <div className="pipeline-lead-row">
                          <div className="pipeline-lead-name" title={lead.businessName}>
                            {lead.businessName}
                          </div>
                          {score != null && (
                            <span className={`score-badge score-badge-${tone}`}>{score}</span>
                          )}
                        </div>
                        {(lead.city || lead.market) && (
                          <div className="pipeline-lead-meta">
                            <MapPin size={11} />
                            <span>{lead.city || lead.market}</span>
                          </div>
                        )}
                        <div className="pipeline-lead-chips">
                          {lead.best_channel && (
                            <span className="channel-badge">
                              <ChIcon size={10} />
                              {lead.best_channel}
                            </span>
                          )}
                          {topSignal && (
                            <span className="signal-chip signal-chip-positive" title={topSignal}>
                              {topSignal}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            );
          })}
        </motion.div>
      )}

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              className="slideover-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.div
              className="slideover slideover-wide"
              initial={{ x: 720 }}
              animate={{ x: 0 }}
              exit={{ x: 720 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <SlideoverContent selected={selected} onClose={() => setSelected(null)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
