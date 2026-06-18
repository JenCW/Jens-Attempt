const POSITIVE_TERMS = [
  'custom home',
  'custom homes',
  'luxury home',
  'luxury homes',
  'design build',
  'new construction',
  'ground-up',
  'estate',
  'bespoke',
  'high-end residential',
];

const NEGATIVE_TERMS = [
  'remodel',
  'remodeling',
  'renovation',
  'kitchen',
  'bath',
  'bathroom',
  'roofer',
  'roofing',
  'solar',
  'windows',
  'flooring',
  'painting',
  'plumbing',
  'handyman',
  'pool builder',
  'commercial',
  'tract',
  'production builder',
  'spec home',
  'spec builder',
  'franchise',
];

const TARGET_MARKETS = ['orange county', 'san diego', 'los angeles', 'riverside'];

function addBucket(breakdown, key, points, reason) {
  breakdown[key] = breakdown[key] || { points: 0, reasons: [] };
  breakdown[key].points += points;
  if (reason) breakdown[key].reasons.push(reason);
}

function normalizeProspect(input = {}) {
  const cleanedContactName = String(input.contactName || '')
    .trim()
    .replace(/^"+|"+$/g, '');
  const contactName =
    /^(business owner|owner|homeowner|contact)$/i.test(cleanedContactName) ? '' : cleanedContactName;

  return {
    ...input,
    businessName: input.businessName || input.title || 'Unknown',
    contactName,
    contactEmail: input.contactEmail || input.email || '',
    contactPhone: input.contactPhone || input.phone || '',
    website: input.website || '',
    address: input.address || '',
    city: input.city || '',
    market: input.market || '',
    description: input.description || '',
    reviewCount: Number(input.reviewCount || 0),
    rating: Number(input.rating || 0),
  };
}

export function scoreProspectDeterministic(input = {}) {
  const prospect = normalizeProspect(input);
  const haystack = [
    prospect.businessName,
    prospect.website,
    prospect.address,
    prospect.city,
    prospect.market,
    prospect.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const breakdown = {};
  const blockedReasons = [];

  if (TARGET_MARKETS.some((term) => haystack.includes(term))) {
    addBucket(breakdown, 'geography', 10, 'target SoCal market');
  } else if (prospect.city || prospect.market) {
    addBucket(breakdown, 'geography', 5, 'location present but not clearly target market');
  }

  if (prospect.contactEmail) {
    addBucket(breakdown, 'contactability', 12, 'email found');
  } else if (prospect.contactPhone) {
    addBucket(breakdown, 'contactability', 6, 'phone found');
  } else {
    blockedReasons.push('no_contact_channel');
  }

  if (prospect.website) {
    addBucket(breakdown, 'channel_viability', 4, 'website found');
  } else {
    addBucket(breakdown, 'brand_system_gap', 6, 'no website visible');
  }

  if (prospect.reviewCount >= 5) {
    addBucket(breakdown, 'growth_activity', 5, 'review depth suggests operating business');
  }
  if (prospect.rating >= 4.5) {
    addBucket(breakdown, 'growth_activity', 3, 'strong review rating');
  }

  const positiveHit = POSITIVE_TERMS.find((term) => haystack.includes(term));
  if (positiveHit) {
    addBucket(breakdown, 'icp_fit', 14, `builder signal: ${positiveHit}`);
    addBucket(breakdown, 'custom_luxury_evidence', 8, `builder signal: ${positiveHit}`);
  } else {
    addBucket(breakdown, 'icp_fit', 4, 'builder category not obvious');
  }

  const negativeHits = NEGATIVE_TERMS.filter((term) => haystack.includes(term));
  if (negativeHits.length) {
    addBucket(breakdown, 'risk_penalties', negativeHits.length * -8, `negative builder type: ${negativeHits.join(', ')}`);
    blockedReasons.push('bad_fit_builder_type');
  }

  if (!prospect.contactEmail && prospect.contactPhone) {
    addBucket(breakdown, 'channel_viability', 2, 'LinkedIn-first or phone-first candidate');
  }

  if (!prospect.website || prospect.reviewCount < 3) {
    addBucket(breakdown, 'brand_system_gap', 4, 'visible trust or system gap');
  }

  const score_base = Object.values(breakdown).reduce((sum, bucket) => sum + bucket.points, 0);
  const bestChannel = prospect.contactEmail ? 'email' : prospect.contactPhone ? 'linkedin' : 'needs-research';
  const channelReadiness = blockedReasons.length
    ? 'blocked'
    : prospect.contactEmail
      ? 'email-ready'
      : prospect.contactPhone
        ? 'linkedin-only'
        : 'needs-research';

  const fitRationale = [
    positiveHit ? `Looks like a custom/luxury builder (${positiveHit}).` : 'Builder fit is not obvious from the listing.',
    prospect.contactEmail ? 'Direct email is available.' : prospect.contactPhone ? 'No email found, but phone exists for LinkedIn-first review.' : 'No obvious contact channel found.',
    !prospect.website ? 'Website gap is visible.' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    ...prospect,
    score_base,
    score_breakdown: breakdown,
    score_rationale: fitRationale,
    likely_angle: !prospect.website
      ? 'Lead with missing or weak web presence and follow-up systems.'
      : 'Lead with operational follow-up, referral flywheel, and brand-system alignment.',
    objection_risk: prospect.contactEmail ? 'medium' : 'high',
    best_channel: bestChannel,
    score_confidence: positiveHit ? 'high' : 'medium',
    blocked_reasons: blockedReasons,
    channel_readiness: channelReadiness,
    qualificationReasons: Object.values(breakdown).flatMap((bucket) => bucket.reasons),
  };
}

async function scoreProspectWithAI(prospect, anthropic) {
  if (!anthropic) {
    return {
      score_ai: 0,
      score_confidence: prospect.score_confidence || 'medium',
      score_rationale: prospect.score_rationale,
      likely_angle: prospect.likely_angle,
      objection_risk: prospect.objection_risk,
      best_channel: prospect.best_channel,
    };
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      system:
        "You score prospects for Jen Cortez-Walters at branded+Flow, which sells an AI front office to small, owner-led residential remodelers in Southern California (kitchen & bath, design-build, whole-home renovation, ADU specialists). Reward remodeling/renovation positioning and owner-led signals; penalize production/tract/spec builders, national franchises, pure new-construction custom builders, commercial-only, and single-trade shops. Return JSON only with keys score_ai, score_confidence, score_rationale, likely_angle, objection_risk, best_channel. score_ai is an integer between -10 and 10. Keep rationale to 2 sentences max.",
      messages: [
        {
          role: 'user',
          content: `Score this Southern California residential remodeler prospect for sales outreach.\n${JSON.stringify(prospect, null, 2)}`,
        },
      ],
    });

    const text = message.content[0]?.type === 'text' ? message.content[0].text : '{}';
    const match = text.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : {};
    return {
      score_ai: Number.isFinite(Number(parsed.score_ai)) ? Number(parsed.score_ai) : 0,
      score_confidence: parsed.score_confidence || prospect.score_confidence || 'medium',
      score_rationale: parsed.score_rationale || prospect.score_rationale,
      likely_angle: parsed.likely_angle || prospect.likely_angle,
      objection_risk: parsed.objection_risk || prospect.objection_risk,
      best_channel: parsed.best_channel || prospect.best_channel,
    };
  } catch {
    return {
      score_ai: 0,
      score_confidence: prospect.score_confidence || 'medium',
      score_rationale: prospect.score_rationale,
      likely_angle: prospect.likely_angle,
      objection_risk: prospect.objection_risk,
      best_channel: prospect.best_channel,
    };
  }
}

export async function enrichProspectForSales(input = {}, { anthropic } = {}) {
  const deterministic = scoreProspectDeterministic(input);
  const ai = await scoreProspectWithAI(deterministic, anthropic);
  const score_total = deterministic.score_base + ai.score_ai;
  const blocked = Array.from(new Set([...(deterministic.blocked_reasons || []), ...(input.blocked_reasons || [])]));

  return {
    ...deterministic,
    score_ai: ai.score_ai,
    score_total,
    score_confidence: ai.score_confidence,
    score_rationale: ai.score_rationale,
    likely_angle: ai.likely_angle,
    objection_risk: ai.objection_risk,
    best_channel: ai.best_channel,
    blocked_reasons: blocked,
    status: blocked.length ? 'scored' : 'scored',
    enrichment_metadata: {
      scoredAt: new Date().toISOString(),
      scorer: anthropic ? 'hybrid' : 'deterministic',
    },
  };
}
