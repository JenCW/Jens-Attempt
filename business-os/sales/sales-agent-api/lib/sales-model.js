const TERMINAL_STATUSES = new Set([
  'closed-lost',
  'closed-won',
  'unsubscribed',
  'bounced',
  'do-not-contact',
]);
const FOLLOW_UP_STOP_STATUSES = new Set([
  'replied',
  'booked',
  'proposal-sent',
  'signed',
  'paid',
  'onboarding',
  'closed-won',
  'closed-lost',
  'unsubscribed',
  'bounced',
  'do-not-contact',
]);

export const LEAD_STATUSES = [
  'prospected',
  'enriched',
  'scored',
  'drafted',
  'pending',
  'approved-pending-send',
  'sent',
  'replied',
  'booked',
  'proposal-sent',
  'signed',
  'paid',
  'onboarding',
  'closed-won',
  'closed-lost',
  'unsubscribed',
  'bounced',
  'do-not-contact',
];

const ALLOWED_TRANSITIONS = {
  prospected: ['enriched', 'scored', 'drafted', 'closed-lost', 'do-not-contact'],
  enriched: ['scored', 'drafted', 'closed-lost', 'do-not-contact'],
  scored: ['drafted', 'closed-lost', 'do-not-contact'],
  drafted: ['pending', 'approved-pending-send', 'closed-lost', 'do-not-contact'],
  pending: ['approved-pending-send', 'closed-lost', 'do-not-contact'],
  'approved-pending-send': ['sent', 'closed-lost', 'do-not-contact'],
  sent: ['replied', 'closed-lost', 'bounced', 'unsubscribed', 'do-not-contact'],
  replied: ['booked', 'proposal-sent', 'closed-lost', 'unsubscribed', 'do-not-contact'],
  booked: ['proposal-sent', 'closed-lost', 'do-not-contact'],
  'proposal-sent': ['signed', 'paid', 'closed-won', 'closed-lost'],
  signed: ['paid', 'closed-won', 'closed-lost'],
  paid: ['onboarding', 'closed-won'],
  onboarding: ['closed-won'],
  'closed-won': [],
  'closed-lost': [],
  unsubscribed: [],
  bounced: [],
  'do-not-contact': [],
};

export function makeId(prefix = 'sales') {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
}

function makeProspectId(input = {}) {
  const email = slugify(input.contactEmail || input.email || '');
  if (email) return `prospect-${email}`;

  const business = slugify(input.businessName || input.title || '');
  const city = slugify(input.city || '');
  if (business || city) {
    return `prospect-${business || 'unknown'}-${city || 'market'}`;
  }

  return makeId('prospect');
}

export function normalizeOutreachFields(input = {}) {
  return {
    subject: input.subject || input.emailSubject || '',
    body: input.body || input.emailBody || '',
    linkedinConnectNote: input.linkedinConnectNote || '',
    linkedinDm: input.linkedinDm || '',
    linkedinFollowUp: input.linkedinFollowUp || '',
  };
}

function normalizeArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean).map((item) => String(item).trim()).filter(Boolean);
  return [String(value).trim()].filter(Boolean);
}

function normalizeScoreFields(input = {}) {
  return {
    score_base: Number.isFinite(Number(input.score_base)) ? Number(input.score_base) : null,
    score_ai: Number.isFinite(Number(input.score_ai)) ? Number(input.score_ai) : null,
    score_total: Number.isFinite(Number(input.score_total))
      ? Number(input.score_total)
      : Number.isFinite(Number(input.score))
        ? Number(input.score)
        : null,
    score_confidence: input.score_confidence || input.scoreConfidence || null,
    score_breakdown: input.score_breakdown || input.scoreBreakdown || null,
    score_rationale: input.score_rationale || input.scoreRationale || input.rationale || '',
    likely_angle: input.likely_angle || input.likelyAngle || '',
    objection_risk: input.objection_risk || input.objectionRisk || '',
    best_channel: input.best_channel || input.bestChannel || '',
  };
}

export function buildBlockedReasons(input = {}) {
  const blocked = new Set(normalizeArray(input.blocked_reasons || input.blockedReasons));
  const status = input.status || '';

  if (input.doNotContact || status === 'do-not-contact') blocked.add('do_not_contact');
  if (input.hasReplied || status === 'replied') blocked.add('reply_open');
  if (status === 'unsubscribed') blocked.add('unsubscribed');
  if (status === 'bounced') blocked.add('bounced');
  if (input.isDuplicate) blocked.add('duplicate');
  if (input.badFitBuilderType) blocked.add('bad_fit_builder_type');
  if (input.lowConfidencePersonalization) blocked.add('low_confidence_personalization');
  if (input.personalizationRequired && !String(input.personalizationPoint || '').trim()) {
    blocked.add('missing_personalization');
  }

  return Array.from(blocked);
}

function buildStageHistory(input = {}, status) {
  const history = Array.isArray(input.stageHistory) ? [...input.stageHistory] : [];
  if (!history.length) {
    history.push({
      status,
      at: input.createdAt || new Date().toISOString(),
      reason: input.stageReason || 'created',
    });
  }
  return history;
}

export function createLeadRecord(input = {}) {
  const outreach = normalizeOutreachFields(input);
  const status = input.status || 'drafted';
  const scores = normalizeScoreFields(input);
  const blocked_reasons = buildBlockedReasons({ ...input, status });
  const firstTouchStartedAt = input.firstTouchStartedAt || input.first_touch_started_at || input.createdAt || new Date().toISOString();
  const firstTouchSlaMinutes = Number.isFinite(Number(input.firstTouchSlaMinutes || input.first_touch_sla_minutes))
    ? Number(input.firstTouchSlaMinutes || input.first_touch_sla_minutes)
    : 15;
  const maxFollowUps = Number.isFinite(Number(input.maxFollowUps || input.max_follow_ups))
    ? Number(input.maxFollowUps || input.max_follow_ups)
    : 4;
  const followUpCount = Number.isFinite(Number(input.followUpCount || input.follow_up_count))
    ? Number(input.followUpCount || input.follow_up_count)
    : 0;
  const followUpCadenceDays = Number.isFinite(Number(input.followUpCadenceDays || input.follow_up_cadence_days))
    ? Number(input.followUpCadenceDays || input.follow_up_cadence_days)
    : 4;

  return {
    id: input.id || makeId('lead'),
    airtable_record_id: input.airtable_record_id || input.airtableRecordId || null,
    firebase_prospect_id: input.firebase_prospect_id || input.firebaseProspectId || null,
    businessName: input.businessName || 'Unknown',
    contactName: input.contactName || '',
    contactEmail: input.contactEmail || '',
    contactPhone: input.contactPhone || '',
    city: input.city || '',
    address: input.address || '',
    market: input.market || '',
    website: input.website || '',
    source: input.source || 'unknown',
    status,
    stageLabel: input.stageLabel || status,
    rawScrape: input.rawScrape || input.raw || null,
    enrichment_metadata: input.enrichment_metadata || input.enrichmentMetadata || null,
    qualificationReasons: normalizeArray(input.qualificationReasons || input.qualification_reasons),
    channel_readiness: input.channel_readiness || input.channelReadiness || '',
    ...scores,
    rationale: input.rationale || scores.score_rationale || '',
    personalizationPoint: input.personalizationPoint || '',
    subject: outreach.subject,
    body: outreach.body,
    linkedinConnectNote: outreach.linkedinConnectNote,
    linkedinDm: outreach.linkedinDm,
    linkedinFollowUp: outreach.linkedinFollowUp,
    blocked_reasons,
    doNotContact: blocked_reasons.includes('do_not_contact'),
    reply_status: input.reply_status || input.replyStatus || null,
    reply_intent: input.reply_intent || input.replyIntent || null,
    reply_last_received_at: input.reply_last_received_at || input.replyLastReceivedAt || null,
    reply_last_message: input.reply_last_message || input.replyLastMessage || '',
    reply_draft_subject: input.reply_draft_subject || input.replyDraftSubject || '',
    reply_draft_body: input.reply_draft_body || input.replyDraftBody || '',
    reply_requires_approval: input.reply_requires_approval ?? input.replyRequiresApproval ?? false,
    meeting_booked_at: input.meeting_booked_at || input.meetingBookedAt || null,
    booking_url: input.booking_url || input.bookingUrl || '',
    call_outcome: input.call_outcome || input.callOutcome || '',
    proposal_id: input.proposal_id || input.proposalId || '',
    proposal_slug: input.proposal_slug || input.proposalSlug || '',
    proposal_status: input.proposal_status || input.proposalStatus || '',
    client_id: input.client_id || input.clientId || '',
    handoff_status: input.handoff_status || input.handoffStatus || '',
    handoff_at: input.handoff_at || input.handoffAt || null,
    approvalNotes: input.approvalNotes || '',
    rejectionNotes: input.rejectionNotes || '',
    createdAt: input.createdAt || new Date().toISOString(),
    approvedAt: input.approvedAt || null,
    sentAt: input.sentAt || null,
    rejectedAt: input.rejectedAt || null,
    updatedAt: input.updatedAt || new Date().toISOString(),
    firstTouchStartedAt,
    firstTouchSlaMinutes,
    firstTouchDeadlineAt: input.firstTouchDeadlineAt || input.first_touch_deadline_at || null,
    firstTouchAt: input.firstTouchAt || input.first_touch_at || input.sentAt || null,
    slaStatus: input.slaStatus || input.sla_status || null,
    slaMissedAt: input.slaMissedAt || input.sla_missed_at || null,
    slaEscalatedAt: input.slaEscalatedAt || input.sla_escalated_at || null,
    maxFollowUps,
    followUpCount,
    followUpCadenceDays,
    followUpStopReason: input.followUpStopReason || input.follow_up_stop_reason || '',
    followUpLastSentAt: input.followUpLastSentAt || input.follow_up_last_sent_at || null,
    nextFollowUpAt: input.nextFollowUpAt || input.next_follow_up_at || null,
    stageHistory: buildStageHistory(input, status),
  };
}

export function createProspectRecord(input = {}) {
  const outreach = normalizeOutreachFields(input);
  const scores = normalizeScoreFields(input);
  const status = input.status || 'prospected';
  const blocked_reasons = buildBlockedReasons({ ...input, status });

  return {
    id: input.id || makeProspectId(input),
    firestore_document_path: input.firestore_document_path || input.firestoreDocumentPath || '',
    businessName: input.businessName || 'Unknown',
    contactName: input.contactName || '',
    contactEmail: input.contactEmail || input.email || '',
    contactPhone: input.contactPhone || input.phone || '',
    website: input.website || '',
    address: input.address || '',
    city: input.city || '',
    market: input.market || '',
    source: input.source || 'unknown',
    status,
    promotion_status: input.promotion_status || input.promotionStatus || 'not-promoted',
    promoted_lead_id: input.promoted_lead_id || input.promotedLeadId || '',
    promoted_at: input.promoted_at || input.promotedAt || null,
    rawScrape: input.rawScrape || input.raw || null,
    enrichment_metadata: input.enrichment_metadata || input.enrichmentMetadata || null,
    qualificationReasons: normalizeArray(input.qualificationReasons || input.qualification_reasons),
    channel_readiness: input.channel_readiness || input.channelReadiness || '',
    blocked_reasons,
    ...scores,
    rationale: input.rationale || scores.score_rationale || '',
    personalizationPoint: input.personalizationPoint || '',
    subject: outreach.subject,
    body: outreach.body,
    linkedinConnectNote: outreach.linkedinConnectNote,
    linkedinDm: outreach.linkedinDm,
    linkedinFollowUp: outreach.linkedinFollowUp,
    createdAt: input.createdAt || new Date().toISOString(),
    updatedAt: input.updatedAt || new Date().toISOString(),
  };
}

export function canTransitionLead(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) return true;
  if (!currentStatus) return true;
  if (TERMINAL_STATUSES.has(currentStatus)) return false;
  return (ALLOWED_TRANSITIONS[currentStatus] || []).includes(nextStatus);
}

export function transitionLeadRecord(lead, nextStatus, context = {}) {
  if (!canTransitionLead(lead.status, nextStatus)) {
    throw new Error(`Invalid lead transition: ${lead.status} -> ${nextStatus}`);
  }

  const next = createLeadRecord({
    ...lead,
    ...context,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
    stageHistory: [
      ...(Array.isArray(lead.stageHistory) ? lead.stageHistory : []),
      {
        status: nextStatus,
        at: new Date().toISOString(),
        reason: context.stageReason || 'manual-update',
      },
    ],
  });

  return next;
}

export function canSendLead(lead) {
  const blocked = buildBlockedReasons(lead);
  return {
    ok: lead.status === 'approved-pending-send' && blocked.length === 0,
    blockedReasons: blocked,
  };
}

export function isTerminalLeadStatus(status) {
  return TERMINAL_STATUSES.has(status);
}

function addMinutes(iso, minutes) {
  const base = new Date(iso).getTime();
  if (!Number.isFinite(base)) return null;
  return new Date(base + (Math.max(1, minutes) * 60 * 1000)).toISOString();
}

function addDays(iso, days) {
  const base = new Date(iso).getTime();
  if (!Number.isFinite(base)) return null;
  return new Date(base + (Math.max(1, days) * 24 * 60 * 60 * 1000)).toISOString();
}

export function evaluateLeadGuardrails(lead, nowIso = new Date().toISOString()) {
  const now = new Date(nowIso).getTime();
  const normalized = createLeadRecord(lead);

  const deadlineAt = normalized.firstTouchDeadlineAt
    || addMinutes(normalized.firstTouchStartedAt, normalized.firstTouchSlaMinutes);
  const sentAt = normalized.firstTouchAt || normalized.sentAt;

  const slaMissed = !sentAt && deadlineAt && Number.isFinite(now) && new Date(deadlineAt).getTime() < now;
  const slaStatus = sentAt ? 'met' : (slaMissed ? 'missed' : 'pending');

  let stopReason = '';
  if (normalized.doNotContact) stopReason = 'do_not_contact';
  else if (normalized.blocked_reasons.includes('unsubscribed')) stopReason = 'unsubscribed';
  else if (normalized.blocked_reasons.includes('bounced')) stopReason = 'bounced';
  else if (FOLLOW_UP_STOP_STATUSES.has(normalized.status)) stopReason = `status:${normalized.status}`;
  else if ((normalized.followUpCount || 0) >= Math.max(0, normalized.maxFollowUps || 0)) stopReason = 'max_follow_ups_reached';

  const followUpStopped = !!stopReason;
  const nextFollowUpAt = normalized.nextFollowUpAt
    || (normalized.followUpLastSentAt
      ? addDays(normalized.followUpLastSentAt, normalized.followUpCadenceDays)
      : addDays(normalized.createdAt, normalized.followUpCadenceDays));
  const followUpDue = !followUpStopped
    && !!nextFollowUpAt
    && Number.isFinite(now)
    && new Date(nextFollowUpAt).getTime() <= now;

  return {
    ...normalized,
    firstTouchDeadlineAt: deadlineAt,
    firstTouchAt: sentAt || null,
    slaStatus,
    slaMissedAt: slaMissed ? (normalized.slaMissedAt || nowIso) : null,
    followUpStopReason: stopReason,
    nextFollowUpAt,
    followUpDue,
    followUpStopped,
    escalationNeeded: slaMissed && !normalized.slaEscalatedAt,
  };
}
