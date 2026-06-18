const STATUS_ALIASES = {
  draft: 'pending',
  pending: 'pending',
  'pending review': 'pending',
  approved: 'approved',
  scheduled: 'approved-pending-publish',
  'approved-pending-publish': 'approved-pending-publish',
  'publish-blocked': 'publish-blocked',
  published: 'published',
  rejected: 'rejected',
};

const PLATFORM_ALIASES = {
  x: 'twitter',
  tweet: 'twitter',
  linkedin: 'linkedin',
  twitter: 'twitter',
  instagram: 'instagram',
  facebook: 'facebook',
  blog: 'blog',
};

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function stableId(input) {
  const text = String(input || 'marketing-item');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

export function normalizePlatform(platform) {
  const key = String(platform || '').trim().toLowerCase();
  return PLATFORM_ALIASES[key] || key || 'linkedin';
}

export function normalizeStatus(status) {
  const key = String(status || '').trim().toLowerCase();
  return STATUS_ALIASES[key] || 'pending';
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== '') return value;
  }
  return '';
}

function deriveHook(item) {
  const explicit = firstNonEmpty(item.hook, item.title, item.excerpt);
  if (explicit) return String(explicit).trim().slice(0, 255);
  const firstLine = String(item.content || '')
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);
  return String(firstLine || '').slice(0, 255);
}

function deriveContentType(platform, item) {
  if (platform === 'blog') return 'article';
  return String(item.contentType || item.type || 'post').trim().toLowerCase();
}

function derivePublishState(status) {
  if (status === 'published') return 'published';
  if (status === 'approved-pending-publish') return 'awaiting-publish';
  if (status === 'publish-blocked') return 'blocked';
  if (status === 'rejected') return 'rejected';
  if (status === 'approved') return 'approved';
  return 'awaiting-approval';
}

function normalizeTimestamp(value, fallback = null) {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

export function normalizeQueueItem(item = {}, overrides = {}) {
  const platform = normalizePlatform(overrides.platform || item.platform);
  const status = normalizeStatus(overrides.status || item.status);
  const title = String(firstNonEmpty(overrides.title, item.title, '')).trim();
  const slugBase = firstNonEmpty(overrides.slug, item.slug, title, deriveHook(item), platform);
  const createdAt = normalizeTimestamp(overrides.createdAt || item.createdAt || item.publishedAt, new Date().toISOString());
  const scheduledAt = normalizeTimestamp(
    overrides.scheduledAt || item.scheduledAt || item.scheduledFor || item.publishAt || null,
    null
  );
  const publishedAt = normalizeTimestamp(overrides.publishedAt || item.publishedAt || null, null);
  const approvalRequired = overrides.approvalRequired ?? item.approvalRequired ?? true;
  const idSeed = firstNonEmpty(
    overrides.id,
    item.id,
    item.slug,
    `${platform}:${title}:${deriveHook(item)}:${scheduledAt || createdAt}`
  );

  return {
    id: String(overrides.id || item.id || stableId(idSeed)),
    platform,
    channelType: platform === 'blog' ? 'blog' : 'social',
    contentType: deriveContentType(platform, item),
    title,
    slug: toSlug(slugBase) || stableId(idSeed),
    excerpt: String(firstNonEmpty(overrides.excerpt, item.excerpt, '')).trim(),
    content: String(firstNonEmpty(overrides.content, item.content, item.body_markdown, '')).trim(),
    hook: deriveHook({ ...item, ...overrides }),
    hashtags: Array.isArray(overrides.hashtags || item.hashtags) ? [...(overrides.hashtags || item.hashtags)] : [],
    tags: Array.isArray(overrides.tags || item.tags) ? [...(overrides.tags || item.tags)] : [],
    visualDirection: String(firstNonEmpty(overrides.visualDirection, item.visualDirection, '')).trim(),
    cta: String(firstNonEmpty(overrides.cta, item.cta, '')).trim(),
    reasoning: String(firstNonEmpty(overrides.reasoning, item.reasoning, '')).trim(),
    angle: overrides.angle || item.angle || null,
    source: String(firstNonEmpty(overrides.source, item.source, 'manual')).trim(),
    status,
    approvalRequired: Boolean(approvalRequired),
    publishState: derivePublishState(status),
    createdAt,
    updatedAt: normalizeTimestamp(overrides.updatedAt || item.updatedAt || createdAt, createdAt),
    scheduledAt,
    publishedAt,
    approvedAt: normalizeTimestamp(overrides.approvedAt || item.approvedAt || null, null),
    rejectedAt: normalizeTimestamp(overrides.rejectedAt || item.rejectedAt || null, null),
    publishBlockedAt: normalizeTimestamp(overrides.publishBlockedAt || item.publishBlockedAt || null, null),
    publishBlockedReason: String(firstNonEmpty(overrides.publishBlockedReason, item.publishBlockedReason, '')).trim(),
    publishRequestedAt: normalizeTimestamp(overrides.publishRequestedAt || item.publishRequestedAt || null, null),
    approvalNotes: String(firstNonEmpty(overrides.approvalNotes, item.approvalNotes, '')).trim(),
    rejectionNotes: String(firstNonEmpty(overrides.rejectionNotes, item.rejectionNotes, '')).trim(),
    weekOf: String(firstNonEmpty(overrides.weekOf, item.weekOf, '')).trim(),
    scheduledFor: scheduledAt,
    airtableRecordId: String(firstNonEmpty(overrides.airtableRecordId, item.airtableRecordId, '')).trim(),
    airtableSyncedAt: normalizeTimestamp(overrides.airtableSyncedAt || item.airtableSyncedAt || null, null),
    metadata: {
      isThread: Boolean(overrides.isThread ?? item.isThread),
      sourceUrl: firstNonEmpty(overrides.sourceUrl, item.sourceUrl, ''),
      connectorRequired: platform !== 'blog',
    },
  };
}

export function normalizeCalendarState(calendar = {}) {
  const posts = Array.isArray(calendar.posts) ? calendar.posts : [];
  const deduped = new Map();

  for (const post of posts) {
    const normalized = normalizeQueueItem(post);
    const key = normalized.airtableRecordId || normalized.id;
    deduped.set(key, normalized);
  }

  return {
    version: 2,
    sourceOfTruth: calendar.sourceOfTruth || 'local-cache',
    syncedAt: normalizeTimestamp(calendar.syncedAt || null, null),
    posts: [...deduped.values()].sort((a, b) => {
      const aTime = new Date(a.scheduledAt || a.createdAt).getTime();
      const bTime = new Date(b.scheduledAt || b.createdAt).getTime();
      return aTime - bTime;
    }),
  };
}

export function buildKpis(calendar = {}, accounts = { accounts: [] }) {
  const posts = normalizeCalendarState(calendar).posts;
  const connectedCount = Array.isArray(accounts.accounts)
    ? accounts.accounts.filter((account) => account.connected).length
    : 0;

  const byPlatform = posts.reduce((acc, post) => {
    const bucket = acc[post.platform] || {
      pending: 0,
      approved: 0,
      published: 0,
      blocked: 0,
      total: 0,
    };
    bucket.total += 1;
    if (post.status === 'pending') bucket.pending += 1;
    if (post.status === 'approved' || post.status === 'approved-pending-publish') bucket.approved += 1;
    if (post.status === 'published') bucket.published += 1;
    if (post.status === 'publish-blocked') bucket.blocked += 1;
    acc[post.platform] = bucket;
    return acc;
  }, {});

  return {
    connectedAccounts: connectedCount,
    pendingApprovals: posts.filter((post) => post.status === 'pending').length,
    approvedWaitingToPublish: posts.filter((post) => post.status === 'approved-pending-publish').length,
    publishedItems: posts.filter((post) => post.status === 'published').length,
    blockedPublishes: posts.filter((post) => post.status === 'publish-blocked').length,
    byPlatform,
  };
}

export function buildAnalytics(calendar = {}, blog = { posts: [] }, range = '30d') {
  const posts = normalizeCalendarState(calendar).posts;
  const now = Date.now();
  const ranges = { '7d': 7, '30d': 30, '90d': 90 };
  const days = ranges[String(range)] || 30;
  const cutoff = now - days * 24 * 60 * 60 * 1000;

  const inRange = posts.filter((post) => {
    const timestamp = new Date(post.publishedAt || post.createdAt).getTime();
    return timestamp >= cutoff;
  });

  const summary = {
    totalQueueItems: inRange.length,
    postsPublished: inRange.filter((post) => post.status === 'published').length,
    postsAwaitingApproval: inRange.filter((post) => post.status === 'pending').length,
    postsAwaitingPublish: inRange.filter((post) => post.status === 'approved-pending-publish').length,
    blockedPublishes: inRange.filter((post) => post.status === 'publish-blocked').length,
    blogPostsPublished: (blog.posts || []).filter((post) => {
      const timestamp = new Date(post.publishedAt || 0).getTime();
      return timestamp >= cutoff;
    }).length,
  };

  const platforms = {};
  for (const post of inRange) {
    const bucket = platforms[post.platform] || {
      platform: post.platform,
      queued: 0,
      published: 0,
      pending: 0,
      blocked: 0,
    };
    bucket.queued += 1;
    if (post.status === 'published') bucket.published += 1;
    if (post.status === 'pending') bucket.pending += 1;
    if (post.status === 'publish-blocked') bucket.blocked += 1;
    platforms[post.platform] = bucket;
  }

  const topPosts = inRange
    .filter((post) => post.status === 'published')
    .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime())
    .slice(0, 5)
    .map((post) => ({
      platform: post.platform,
      title: post.title,
      content: post.content.slice(0, 320),
      publishedAt: post.publishedAt,
      source: post.source,
    }));

  return {
    range: String(range),
    summary,
    platforms,
    topPosts,
    dataSource: 'derived-from-local-queue-and-blog-cache',
  };
}
