/**
 * Prospect Aggregator — pulls new builder prospects from Apify Google Maps.
 *
 * Mirrors the signal-aggregator pattern from marketing-agent-api but for
 * sales prospects instead of content signals. Rotates through SoCal markets
 * daily based on day-of-week so results don't overlap.
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

export const PROSPECT_MARKETS = [
  { query: 'kitchen and bath remodeler', location: 'Orange County, California' },
  { query: 'home remodeling contractor', location: 'San Diego, California' },
  { query: 'design build remodeler', location: 'Los Angeles, California' },
  { query: 'whole home renovation contractor', location: 'Riverside County, California' },
];

const SEARCH_VARIATIONS = [
  'kitchen and bath remodeler',
  'home remodeling contractor',
  'design build remodel',
  'whole home renovation',
  'ADU builder',
];

const POSITIVE_TERMS = [
  'remodel',
  'remodeling',
  'renovation',
  'kitchen remodel',
  'bath remodel',
  'bathroom remodel',
  'design build',
  'home addition',
  'whole home',
  'adu',
  'garage conversion',
];

const NEGATIVE_TERMS = [
  'custom home',
  'custom homes',
  'luxury home',
  'luxury homes',
  'new construction',
  'ground-up',
  'estate home',
  'tract',
  'production builder',
  'spec home',
  'spec builder',
  'franchise',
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
];

const SOCIAL_HOSTS = ['linkedin.com', 'facebook.com', 'instagram.com', 'youtube.com', 'houzz.com'];

const GROWTH_SIGNAL_TERMS = [
  'hiring',
  'career',
  'careers',
  'awards',
  'award-winning',
  'featured',
  'press',
  'news',
  'expansion',
  'new office',
  'opening',
  'groundbreaking',
  'launch',
];
const DEEP_ENRICH_LIMIT = Number(process.env.SALES_DEEP_ENRICH_LIMIT || 8);
const DEEP_ENRICH_CONCURRENCY = Number(process.env.SALES_DEEP_ENRICH_CONCURRENCY || 3);
const APIFY_POLL_INTERVAL_MS = Number(process.env.SALES_APIFY_POLL_INTERVAL_MS || 5000);
const APIFY_POLL_MAX_ATTEMPTS = Number(process.env.SALES_APIFY_POLL_MAX_ATTEMPTS || 10);
const REQUIRE_SOCAL_MATCH = String(process.env.SALES_REQUIRE_SOCAL_MATCH || 'true').toLowerCase() !== 'false';
const LEAD_RADAR_PATHS = String(process.env.SALES_LEAD_RADAR_PATHS || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SALES_API_ROOT = path.join(__dirname, '..');
const REPO_ROOT = path.join(SALES_API_ROOT, '..', '..', '..');
const SOCAL_TERMS = [
  'orange county',
  'san diego',
  'los angeles',
  'la county',
  'riverside',
  'inland empire',
  'newport beach',
  'irvine',
  'laguna beach',
  'laguna niguel',
  'laguna hills',
  'huntington beach',
  'mission viejo',
  'san clemente',
  'carlsbad',
  'encinitas',
  'la jolla',
  'del mar',
  'beverly hills',
  'pasadena',
  'malibu',
  'manhattan beach',
  'palos verdes',
  'temecula',
  'murrieta',
  'corona',
];

/**
 * Pick the market to scan for today (rotates by weekday).
 */
export function marketForToday() {
  const dayIndex = new Date().getDay();
  return PROSPECT_MARKETS[dayIndex % PROSPECT_MARKETS.length];
}

async function fetchJson(url, init, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, {
      ...(init || {}),
      signal: init?.signal || controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${res.status} ${res.statusText} — ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function extractEmailFromWebsite(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const html = await res.text();
    const match = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    return match ? match[0] : '';
  } catch {
    return '';
  }
}

function normalizeWebsiteUrl(url = '') {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

function normalizeEmail(raw = '') {
  const value = String(raw || '').trim().toLowerCase();
  if (!value || !value.includes('@')) return '';
  if (/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(value)) return '';
  if (/^no-?reply@/.test(value)) return '';
  return value;
}

function normalizePhone(raw = '') {
  const value = String(raw || '').trim();
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  if (digits.length < 10) return '';
  return value;
}

function isSoCalFit(prospect = {}) {
  if (!REQUIRE_SOCAL_MATCH) return true;
  const haystack = [
    prospect.city,
    prospect.address,
    prospect.market,
    prospect.description,
    prospect.websiteIntel?.title,
    prospect.websiteIntel?.metaDescription,
    ...(prospect.serpSignals?.snippets || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return SOCAL_TERMS.some((term) => haystack.includes(term));
}

function stripHtml(input = '') {
  return String(input || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function uniq(values = []) {
  return Array.from(new Set(values.filter(Boolean).map((v) => String(v).trim()).filter(Boolean)));
}

function first(value = [], fallback = '') {
  return Array.isArray(value) && value.length > 0 ? value[0] : fallback;
}

function summarizeWebsiteSignals(text = '') {
  const lower = String(text || '').toLowerCase();
  const positiveHits = POSITIVE_TERMS.filter((term) => lower.includes(term));
  const negativeHits = NEGATIVE_TERMS.filter((term) => lower.includes(term));
  return {
    positiveHits: uniq(positiveHits),
    negativeHits: uniq(negativeHits),
    hasAbout: /\babout\b/.test(lower),
    hasPortfolio: /\bportfolio\b|\bprojects\b|\bgallery\b/.test(lower),
    hasTestimonials: /\btestimonial\b|\breview\b|\bclient stories\b/.test(lower),
    hasContact: /\bcontact\b|\bbook a call\b|\bschedule\b/.test(lower),
    hasTeam: /\bteam\b|\bour people\b|\bleadership\b/.test(lower),
    hasCaseStudies: /\bcase stud(y|ies)\b/.test(lower),
    hasBlog: /\bblog\b|\barticles\b|\binsights\b/.test(lower),
  };
}

async function extractWebsiteIntel(url) {
  const normalized = normalizeWebsiteUrl(url);
  if (!normalized) {
    return {
      url: '',
      fetched: false,
      status: null,
      title: '',
      metaDescription: '',
      contactEmails: [],
      contactPhones: [],
      socialLinks: [],
      signals: {
        positiveHits: [],
        negativeHits: [],
        hasAbout: false,
        hasPortfolio: false,
        hasTestimonials: false,
        hasContact: false,
        hasTeam: false,
        hasCaseStudies: false,
        hasBlog: false,
      },
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(normalized, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; brandedflow-sales-radar/1.0; +https://brandedandflow.com)',
      },
    });
    clearTimeout(timeout);

    const html = await res.text();
    const plain = stripHtml(html).slice(0, 50000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDescriptionMatch = html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
    );
    const emailMatches = uniq(html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi) || []);
    const phoneMatches = uniq(
      html.match(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g) || []
    );
    const linkMatches = uniq(
      [...html.matchAll(/href=["']([^"']+)["']/gi)].map((match) => match[1] || '')
    );

    const socialLinks = uniq(
      linkMatches.filter((link) =>
        SOCIAL_HOSTS.some((host) => String(link).toLowerCase().includes(host))
      )
    );

    return {
      url: normalized,
      fetched: true,
      status: res.status,
      title: titleMatch ? stripHtml(titleMatch[1]) : '',
      metaDescription: metaDescriptionMatch ? stripHtml(metaDescriptionMatch[1]) : '',
      contactEmails: emailMatches.slice(0, 5),
      contactPhones: phoneMatches.slice(0, 5),
      socialLinks: socialLinks.slice(0, 6),
      signals: summarizeWebsiteSignals(`${plain} ${titleMatch?.[1] || ''} ${metaDescriptionMatch?.[1] || ''}`),
    };
  } catch (error) {
    return {
      url: normalized,
      fetched: false,
      status: null,
      title: '',
      metaDescription: '',
      contactEmails: [],
      contactPhones: [],
      socialLinks: [],
      signals: {
        positiveHits: [],
        negativeHits: [],
        hasAbout: false,
        hasPortfolio: false,
        hasTestimonials: false,
        hasContact: false,
        hasTeam: false,
        hasCaseStudies: false,
        hasBlog: false,
      },
      error: String(error?.message || error || ''),
    };
  }
}

async function fetchSerpSignals({ businessName, city, market }) {
  const key = process.env.SERP_API_KEY;
  if (!key || !businessName) {
    return { enabled: false, signals: [], topLinks: [], snippets: [] };
  }

  try {
    const query = `${businessName} ${city || ''} ${market || ''} remodeler`;
    const params = new URLSearchParams({
      engine: 'google',
      q: query.trim(),
      num: '5',
      api_key: key,
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`https://serpapi.com/search.json?${params}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { enabled: true, signals: [], topLinks: [], snippets: [], error: `serp ${res.status}` };
    }

    const json = await res.json();
    const results = Array.isArray(json?.organic_results) ? json.organic_results.slice(0, 5) : [];
    const snippets = uniq(results.map((r) => String(r.snippet || '').trim()).filter(Boolean)).slice(0, 4);
    const links = uniq(results.map((r) => String(r.link || '').trim()).filter(Boolean)).slice(0, 4);
    const corpus = `${results.map((r) => `${r.title || ''} ${r.snippet || ''}`).join(' ')}`.toLowerCase();

    const signals = GROWTH_SIGNAL_TERMS.filter((term) => corpus.includes(term)).map((term) => `serp:${term}`);

    return {
      enabled: true,
      signals: uniq(signals),
      topLinks: links,
      snippets,
    };
  } catch (error) {
    return {
      enabled: true,
      signals: [],
      topLinks: [],
      snippets: [],
      error: String(error?.message || error || ''),
    };
  }
}

function emptyWebsiteIntel(url = '') {
  return {
    url: normalizeWebsiteUrl(url),
    fetched: false,
    status: null,
    title: '',
    metaDescription: '',
    contactEmails: [],
    contactPhones: [],
    socialLinks: [],
    signals: {
      positiveHits: [],
      negativeHits: [],
      hasAbout: false,
      hasPortfolio: false,
      hasTestimonials: false,
      hasContact: false,
      hasTeam: false,
      hasCaseStudies: false,
      hasBlog: false,
    },
  };
}

function emptySerpSignals() {
  return { enabled: false, signals: [], topLinks: [], snippets: [] };
}

async function enrichProspectCandidate(candidate, market) {
  const websiteIntel = await extractWebsiteIntel(candidate.website || '');
  const serpSignals = await fetchSerpSignals({
    businessName: candidate.businessName || '',
    city: candidate.city || '',
    market: market?.location || '',
  });

  const contactEmail =
    candidate.contactEmail || first(websiteIntel.contactEmails, '') || (candidate.website ? await extractEmailFromWebsite(candidate.website) : '');
  const contactPhone = candidate.contactPhone || first(websiteIntel.contactPhones, '');

  const enriched = {
    ...candidate,
    contactEmail,
    contactPhone,
    email: contactEmail,
    phone: contactPhone,
    websiteIntel,
    serpSignals,
    channelReadiness: contactEmail
      ? 'email-ready'
      : contactPhone
        ? 'linkedin-only'
        : websiteIntel.signals.hasContact
          ? 'needs-research'
          : 'blocked',
  };

  const rescored = scoreProspect(enriched);
  return {
    ...enriched,
    score: rescored.score,
    qualificationReasons: uniq([...(enriched.qualificationReasons || []), ...rescored.reasons]),
    preferredChannel: contactEmail ? 'email' : 'linkedin',
    leadRadarSignals: uniq([
      ...(websiteIntel.signals.positiveHits || []).map((term) => `website:${term}`),
      ...(serpSignals.signals || []),
    ]),
  };
}

async function mapWithConcurrency(items, concurrency, mapper) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const currentIndex = index++;
      results[currentIndex] = await mapper(items[currentIndex], currentIndex);
    }
  }

  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

function scoreProspect(prospect) {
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

  let score = 0;
  const reasons = [];

  if (prospect.email) {
    score += 4;
    reasons.push('email found');
  } else if (prospect.phone) {
    score += 2;
    reasons.push('phone found');
  }

  if (prospect.website) {
    score += 1;
    reasons.push('website found');
  }

  const siteSignals = prospect.websiteIntel?.signals || {};
  if (siteSignals.hasPortfolio) {
    score += 2;
    reasons.push('portfolio/projects visible');
  }
  if (siteSignals.hasTestimonials) {
    score += 1;
    reasons.push('testimonials/reviews visible');
  }
  if (siteSignals.hasCaseStudies) {
    score += 1;
    reasons.push('case studies visible');
  }
  if (siteSignals.hasContact) {
    score += 1;
    reasons.push('clear contact path');
  }
  if (!siteSignals.hasPortfolio && !siteSignals.hasTestimonials) {
    score += 2;
    reasons.push('visible brand/trust gap');
  }

  if ((prospect.reviewCount || 0) >= 5) {
    score += 1;
    reasons.push('has review depth');
  }

  if ((prospect.rating || 0) >= 4.5) {
    score += 1;
    reasons.push('strong rating');
  }

  for (const term of POSITIVE_TERMS) {
    if (haystack.includes(term)) {
      score += 2;
      reasons.push(`positive signal: ${term}`);
      break;
    }
  }

  for (const term of NEGATIVE_TERMS) {
    if (haystack.includes(term)) {
      score -= 4;
      reasons.push(`negative signal: ${term}`);
    }
  }

  for (const term of siteSignals.positiveHits || []) {
    score += 1;
    reasons.push(`website signal: ${term}`);
  }

  for (const term of siteSignals.negativeHits || []) {
    score -= 3;
    reasons.push(`website negative signal: ${term}`);
  }

  if (Array.isArray(prospect.serpSignals?.signals) && prospect.serpSignals.signals.length > 0) {
    score += Math.min(3, prospect.serpSignals.signals.length);
    reasons.push(`market activity signals: ${prospect.serpSignals.signals.join(', ')}`);
  }

  const qualified =
    score >= 4 &&
    !NEGATIVE_TERMS.some((term) => haystack.includes(term)) &&
    !(siteSignals.negativeHits || []).some((term) => NEGATIVE_TERMS.includes(term));
  return { score, qualified, reasons: [...new Set(reasons)] };
}

function dedupeProspects(prospects) {
  const seen = new Set();
  const deduped = [];
  for (const prospect of prospects) {
    const websiteKey = (() => {
      const website = normalizeWebsiteUrl(prospect.website || '');
      if (!website) return '';
      try {
        return new URL(website).hostname.replace(/^www\./, '').trim().toLowerCase();
      } catch {
        return website.replace(/^https?:\/\//i, '').replace(/^www\./, '').trim().toLowerCase();
      }
    })();
    const key = websiteKey || `${String(prospect.businessName || '').trim().toLowerCase()}|${String(prospect.city || '').trim().toLowerCase()}`;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(prospect);
  }
  return deduped;
}

async function readJsonFileSafe(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeRadarRecord(item, market) {
  const businessName = String(item.businessName || item.name || item.title || item.company || '').trim();
  if (!businessName) return null;

  const contactEmail = normalizeEmail(item.contactEmail || item.email || item.contact?.email || '');
  const contactPhone = normalizePhone(item.contactPhone || item.phone || item.contact?.phone || '');
  const website = normalizeWebsiteUrl(item.website || item.url || item.domain || '');
  const city = String(item.city || item.marketCity || item.location?.city || '').trim();
  const address = String(item.address || item.location?.address || item.location || '').trim();
  const description = String(item.description || item.notes || item.summary || '').trim();
  const signals = uniq([
    ...(Array.isArray(item.signals) ? item.signals : []),
    ...(Array.isArray(item.tags) ? item.tags : []),
    ...(Array.isArray(item.leadRadarSignals) ? item.leadRadarSignals : []),
  ]).map((s) => `radar:${s}`);

  const normalized = {
    id: String(item.id || item.prospectId || '').trim() || undefined,
    businessName,
    contactName: String(item.contactName || item.ownerName || '').trim(),
    contactEmail,
    contactPhone,
    email: contactEmail,
    phone: contactPhone,
    website,
    websiteIntel: emptyWebsiteIntel(website),
    serpSignals: emptySerpSignals(),
    address,
    city: city || market.location.split(',')[0],
    rating: Number(item.rating || item.googleRating || 0) || 0,
    reviewCount: Number(item.reviewCount || item.googleReviewCount || 0) || 0,
    market: String(item.market || item.region || market.location).trim(),
    source: String(item.source || 'lead-radar-feed'),
    discoveredAt: String(item.discoveredAt || item.createdAt || new Date().toISOString()),
    description,
    leadRadarSignals: signals,
  };

  const scored = scoreProspect(normalized);
  return {
    ...normalized,
    score: scored.score,
    qualificationReasons: uniq([...(scored.reasons || []), ...signals]),
    preferredChannel: contactEmail ? 'email' : 'linkedin',
    channelReadiness: contactEmail ? 'email-ready' : contactPhone ? 'linkedin-only' : 'needs-research',
  };
}

async function loadLeadRadarProspects(market) {
  if (LEAD_RADAR_PATHS.length === 0) return [];

  const loaded = [];
  for (const configuredPath of LEAD_RADAR_PATHS) {
    const resolved = path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(REPO_ROOT, configuredPath);
    const data = await readJsonFileSafe(resolved);
    if (!data) continue;

    const records = Array.isArray(data)
      ? data
      : Array.isArray(data.prospects)
        ? data.prospects
        : Array.isArray(data.signals)
          ? data.signals
          : Array.isArray(data.items)
            ? data.items
            : Array.isArray(data.leads)
              ? data.leads
              : [];

    for (const record of records) {
      const normalized = normalizeRadarRecord(record, market);
      if (!normalized) continue;
      if (!normalized.contactEmail && !normalized.contactPhone && !normalized.website) continue;
      if (!isSoCalFit(normalized)) continue;
      loaded.push(normalized);
    }
  }

  return loaded;
}

/**
 * Run the Apify Google Maps scraper against today's market, poll until done,
 * return normalized prospect records. Filter out anything without a contact
 * channel (email or phone).
 */
export async function aggregateDailyProspects() {
  const token = process.env.APIFY_API_TOKEN;
  const market = marketForToday();
  const leadRadarProspects = await loadLeadRadarProspects(market);

  let items = [];
  let apifySkippedReason = null;
  if (token) {
    const queries = SEARCH_VARIATIONS.map((variation) => `${variation} ${market.location}`);

    const run = await fetchJson(
      `https://api.apify.com/v2/acts/compass~crawler-google-places/runs?token=${token}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchStringsArray: queries,
          maxCrawledPlacesPerSearch: 12,
          language: 'en',
          exportPlaceUrls: false,
          additionalInfo: false,
          maxImages: 0,
          maxReviews: 0,
        }),
      }
    );

    const runId = run?.data?.id;
    if (!runId) throw new Error('Apify did not return a run ID');

    // Poll for completion (default max 150s, configurable).
    let status = 'RUNNING';
    let attempts = 0;
    while (status === 'RUNNING' && attempts < APIFY_POLL_MAX_ATTEMPTS) {
      await new Promise((r) => setTimeout(r, APIFY_POLL_INTERVAL_MS));
      const statusRes = await fetchJson(
        `https://api.apify.com/v2/actor-runs/${runId}?token=${token}`
      );
      status = statusRes?.data?.status;
      attempts += 1;
    }

    if (status !== 'SUCCEEDED') {
      apifySkippedReason = `Apify run status: ${status}`;
    } else {
      items = await fetchJson(
        `https://api.apify.com/v2/actor-runs/${runId}/dataset/items?token=${token}&limit=20`
      );
    }
  } else {
    apifySkippedReason = 'APIFY_API_TOKEN not set';
  }

  const prospects = [...leadRadarProspects];
  for (const item of items || []) {
    if (!item?.title) continue;

    const email = normalizeEmail(item.email || '');
    const phone = normalizePhone(item.phone || '');
    const website = normalizeWebsiteUrl(item.website || '');
    if (!email && !phone && !website) continue;

    const normalized = {
      businessName: item.title,
      contactName: '',
      contactEmail: email,
      contactPhone: phone,
      email,
      phone,
      website,
      websiteIntel: emptyWebsiteIntel(website),
      serpSignals: emptySerpSignals(),
      address: item.address || '',
      city: item.city || item.address?.split(',')[1]?.trim() || market.location.split(',')[0],
      rating: item.totalScore || 0,
      reviewCount: item.reviewsCount || 0,
      market: market.location,
      source: 'apify-google-maps',
      discoveredAt: new Date().toISOString(),
      description: item.categoryName || item.description || '',
    };

    if (!isSoCalFit(normalized)) continue;
    const scored = scoreProspect(normalized);
    if (!scored.qualified) continue;

    prospects.push({
      ...normalized,
      score: scored.score,
      qualificationReasons: scored.reasons,
      preferredChannel: normalized.email ? 'email' : 'linkedin',
      channelReadiness: normalized.email ? 'email-ready' : normalized.phone ? 'linkedin-only' : 'needs-research',
      leadRadarSignals: [],
    });
  }

  const deduped = dedupeProspects(prospects).sort((a, b) => {
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    return (b.reviewCount || 0) - (a.reviewCount || 0);
  });

  const deepCandidates = deduped.slice(0, Math.max(1, DEEP_ENRICH_LIMIT));
  const deepEnriched = await mapWithConcurrency(
    deepCandidates,
    Math.max(1, DEEP_ENRICH_CONCURRENCY),
    async (candidate) => {
      try {
        return await enrichProspectCandidate(candidate, market);
      } catch {
        return candidate;
      }
    }
  );

  const byId = new Map();
  for (const lead of deduped) byId.set(lead.id || `${lead.businessName}:${lead.city}`, lead);
  for (const lead of deepEnriched) byId.set(lead.id || `${lead.businessName}:${lead.city}`, lead);

  const finalProspects = [...byId.values()].sort((a, b) => {
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    return (b.reviewCount || 0) - (a.reviewCount || 0);
  });

  if (finalProspects.length === 0) {
    return {
      prospects: [],
      market,
      skipped: true,
      reason: apifySkippedReason || 'No qualified prospects from available radar sources',
      stats: {
        fetchedItems: Array.isArray(items) ? items.length : 0,
        baseQualified: 0,
        deepEnriched: 0,
        leadRadarLoaded: leadRadarProspects.length,
      },
    };
  }

  return {
    prospects: finalProspects,
    market,
    skipped: false,
    reason: apifySkippedReason,
    stats: {
      fetchedItems: Array.isArray(items) ? items.length : 0,
      baseQualified: deduped.length,
      deepEnriched: deepCandidates.length,
      leadRadarLoaded: leadRadarProspects.length,
    },
  };
}
