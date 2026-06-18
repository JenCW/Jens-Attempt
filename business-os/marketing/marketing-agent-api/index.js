import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import Anthropic from "@anthropic-ai/sdk";
import {
  aggregateDailySignals,
  SIGNAL_SOURCES,
} from "./lib/signal-aggregator.js";
import { synthesizeContentPack } from "./lib/synthesis.js";
import { fetchYoutubeTranscript } from "./lib/youtube-transcript.js";
import { draftFromSource } from "./lib/draft-from-source.js";
import {
  buildMarketingPlaybookContext,
  loadMarketingPlaybooks,
} from "./lib/playbooks.js";
import {
  buildAnalytics,
  buildKpis,
  normalizeCalendarState,
  normalizeQueueItem,
} from "./lib/content-model.js";
import {
  DEFAULT_AUTONOMY_STATE,
  dryRunRequested,
  envForcesIntakeLive,
  mergeAutonomyState,
  resolveIntakeMode,
} from "./lib/autonomy.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
// Render and other hosts inject PORT; local dev falls back to 4002.
const PORT = Number(process.env.PORT || 4002);
const AIRTABLE_TOKEN =
  process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN ||
  process.env.AIRTABLE_API_KEY ||
  "";
const AIRTABLE_BASE =
  process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
const CONTENT_TABLE =
  process.env.MARKETING_CONTENT_TABLE_ID || "tblwQPWn5JUM3XqW1";
const IDEAS_TABLE = process.env.MARKETING_IDEAS_TABLE_ID || "tblD5AeOgE8E6Pves";
const CONNECTOR_PUBLISHING_ENABLED =
  String(
    process.env.MARKETING_CONNECTOR_PUBLISHING_ENABLED || "",
  ).toLowerCase() === "true";

const app = express();
app.use(cors());
app.use(express.json());

// ─── API-key auth ─────────────────────────────────────────────────────────────
// Keys come from MARKETING_AGENT_API_KEYS (comma-separated). Fails closed when
// unset. Exempt: /health and OAuth browser redirects (cannot send custom headers).
const API_KEY_EXEMPT_PATHS = [
  /^\/health$/,
  /^\/auth\/[^/]+\/(start|callback)$/,
];

app.use((req, res, next) => {
  if (API_KEY_EXEMPT_PATHS.some((re) => re.test(req.path))) return next();
  const keys = String(process.env.MARKETING_AGENT_API_KEYS || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  if (keys.length === 0) {
    return res.status(503).json({
      error:
        "marketing-agent auth not configured: set MARKETING_AGENT_API_KEYS",
    });
  }
  if (!keys.includes(String(req.headers["x-api-key"] || ""))) {
    return res.status(401).json({ error: "Invalid or missing x-api-key" });
  }
  next();
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Data helpers ─────────────────────────────────────────────────────────────

async function readJson(filename) {
  const fp = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(fp, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeJson(filename, data) {
  const fp = path.join(DATA_DIR, filename);
  await fs.writeFile(fp, JSON.stringify(data, null, 2), "utf-8");
}

async function logAgentActivity(agent, action, status = "completed") {
  const existing = (await readJson("agent-activity.json")) ?? {
    activities: [],
  };
  existing.activities.unshift({
    agent,
    action,
    timestamp: new Date().toISOString(),
    status,
  });
  existing.activities = existing.activities.slice(0, 50);
  await writeJson("agent-activity.json", existing);
}

// ─── Default data ──────────────────────────────────────────────────────────────

const DEFAULT_ACCOUNTS = {
  accounts: [
    { platform: "linkedin", connected: false },
    { platform: "twitter", connected: false },
    { platform: "instagram", connected: false },
    { platform: "facebook", connected: false },
  ],
};

const DEFAULT_STRATEGY = {
  targetAudience:
    "Custom home builders in Southern California building $5M+ homes. Usually founder-led or second-generation teams that need a stronger brand, cleaner website story, and tighter automation around referrals, leads, and client communication.",
  coreMessage:
    "branded+Flow builds the brand, website, and automation system custom home builders need to win trust faster and keep the referral flywheel moving. One system, not three vendors.",
  weeklyCadence:
    "LinkedIn leads. Blog and long-form thought pieces support it. Instagram and Facebook exist to reinforce trust with project proof and builder process. Twitter/X is optional commentary, not the core engine.",
  platformPriority:
    "LinkedIn first for builder authority and pipeline trust. Blog second for pitch assets and proof depth. Instagram third for visuals. Facebook last for local reinforcement.",
  currentFocus:
    "Establish Jennifer as the sharpest voice on builder brand systems in SoCal. Content mix: 50% builder pain/friction, 30% process/proof, 20% offer-adjacent. Every post should help outreach, trust, or a pitch asset.",
  lastUpdated: new Date().toISOString(),
};

const DEFAULT_STRATEGY_RECOMMENDATIONS = {
  recommendations: [
    {
      title: "Increase LinkedIn posting to 5x/week",
      rationale:
        "Current 3x cadence is underperforming vs. algorithm preference. 5x posts per week would put branded+flow top-of-feed for target audience without sacrificing quality.",
      priority: "high",
    },
    {
      title: "Lead with outcome stories, not process",
      rationale:
        "Process content (how-to) gets reads. Outcome stories (builder went from no online presence to 3 inbound inquiries/month) get shares. Shift ratio to 40% outcomes, 40% process, 20% direct.",
      priority: "high",
    },
    {
      title: "Introduce a weekly Instagram Reel",
      rationale:
        "Static posts on Instagram plateau at ~4% engagement. Short video (15-30s) showing before/after brand transformations averages 7-12% and broadens reach to adjacent markets.",
      priority: "medium",
    },
  ],
};

const DEFAULT_CALENDAR = { posts: [] };
const DEFAULT_AGENT_ACTIVITY = { activities: [] };
const DEFAULT_SIGNALS = { signals: [], lastScanAt: null };
const DEFAULT_RADAR_LOG = { runs: [] };
const DEFAULT_BLOG = { posts: [] };
const DEFAULT_AUTONOMY_HEARTBEAT = { at: null, summary: null };
async function ensureDataFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const files = [
    ["accounts.json", DEFAULT_ACCOUNTS],
    ["strategy.json", DEFAULT_STRATEGY],
    ["strategy-recommendations.json", DEFAULT_STRATEGY_RECOMMENDATIONS],
    ["calendar.json", DEFAULT_CALENDAR],
    ["agent-activity.json", DEFAULT_AGENT_ACTIVITY],
    ["signals.json", DEFAULT_SIGNALS],
    ["radar-log.json", DEFAULT_RADAR_LOG],
    ["blog-posts.json", DEFAULT_BLOG],
    ["autonomy-state.json", DEFAULT_AUTONOMY_STATE],
    ["autonomy-heartbeat.json", DEFAULT_AUTONOMY_HEARTBEAT],
  ];

  for (const [filename, defaultData] of files) {
    const fp = path.join(DATA_DIR, filename);
    try {
      await fs.access(fp);
    } catch {
      await writeJson(filename, defaultData);
    }
  }
}

function extractJson(text, fallback) {
  const jsonMatch = String(text || "").match(/\{[\s\S]*\}/);
  if (!jsonMatch) return fallback;
  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    return fallback;
  }
}

function staleTargetAudience(value) {
  const text = String(value || "").toLowerCase();
  return text.includes("pacific northwest") || text.includes("sunbelt");
}

function normalizeStrategyPayload(strategy) {
  const merged = {
    ...DEFAULT_STRATEGY,
    ...(strategy || {}),
  };

  if (staleTargetAudience(merged.targetAudience)) {
    merged.targetAudience = DEFAULT_STRATEGY.targetAudience;
  }

  return {
    ...merged,
    playbookSources: ["setup-marketing-team.md", "marketing-and-skills.md"],
    lastUpdated: merged.lastUpdated || new Date().toISOString(),
  };
}

async function loadStrategyState() {
  const strategy = normalizeStrategyPayload(
    (await readJson("strategy.json")) ?? DEFAULT_STRATEGY,
  );
  await writeJson("strategy.json", strategy);
  return strategy;
}

async function saveStrategyState(strategy) {
  const normalized = normalizeStrategyPayload(strategy);
  await writeJson("strategy.json", normalized);
  return normalized;
}

async function airtableFetch(endpoint, options = {}) {
  if (!AIRTABLE_TOKEN) {
    throw new Error("Airtable credentials are not configured.");
  }

  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${AIRTABLE_TOKEN}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Airtable ${endpoint}: ${res.status} ${text.slice(0, 200)}`,
    );
  }

  if (res.status === 204) return {};
  return res.json();
}

function toAirtableStatus(status) {
  if (status === "published") return "Published";
  if (status === "approved" || status === "approved-pending-publish")
    return "Approved";
  if (status === "rejected") return "Rejected";
  return "Draft";
}

function fromAirtableStatus(status) {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  if (value === "published") return "published";
  if (value === "scheduled") return "approved-pending-publish";
  if (value === "approved") return "approved-pending-publish";
  if (value === "rejected") return "rejected";
  return "pending";
}

function buildAirtableFields(post) {
  return {
    "Week Of":
      post.weekOf ||
      (post.scheduledAt ? post.scheduledAt.slice(0, 10) : undefined),
    Platform:
      post.platform === "blog"
        ? "Blog"
        : post.platform.charAt(0).toUpperCase() + post.platform.slice(1),
    "Content Type": post.contentType === "article" ? "Article" : "Post",
    Hook: post.hook || post.title || "",
    "Full Copy": post.content || "",
    "Visual Direction": post.visualDirection || "",
    CTA: post.cta || "",
    "Suggested Time": post.scheduledAt || "",
    Status: toAirtableStatus(post.status),
  };
}

function mergeCalendarPosts(...collections) {
  const merged = new Map();
  for (const collection of collections) {
    for (const post of collection || []) {
      const normalized = normalizeQueueItem(post);
      const key =
        normalized.airtableRecordId ||
        normalized.id ||
        `${normalized.platform}:${normalized.slug}:${normalized.createdAt}`;
      const existing = merged.get(key);
      merged.set(
        key,
        existing
          ? normalizeQueueItem({ ...existing, ...normalized })
          : normalized,
      );
    }
  }
  return [...merged.values()];
}

async function fetchAirtableCalendarPosts() {
  const data = await airtableFetch(
    `${CONTENT_TABLE}?maxRecords=100&sort%5B0%5D%5Bfield%5D=Week%20Of&sort%5B0%5D%5Bdirection%5D=asc`,
  );
  return (data.records || []).map((record) =>
    normalizeQueueItem({
      id: record.id,
      airtableRecordId: record.id,
      platform: record.fields.Platform,
      title: record.fields.Hook,
      content: record.fields["Full Copy"],
      visualDirection: record.fields["Visual Direction"],
      cta: record.fields.CTA,
      scheduledAt:
        record.fields["Suggested Time"] || record.fields["Week Of"] || null,
      weekOf: record.fields["Week Of"] || "",
      status: fromAirtableStatus(record.fields.Status),
      source: "airtable",
      airtableSyncedAt: new Date().toISOString(),
    }),
  );
}

async function loadCalendarState() {
  const local = normalizeCalendarState(
    (await readJson("calendar.json")) ?? DEFAULT_CALENDAR,
  );
  if (!AIRTABLE_TOKEN) return local;

  try {
    const remotePosts = await fetchAirtableCalendarPosts();
    const merged = normalizeCalendarState({
      ...local,
      sourceOfTruth: "airtable+local-cache",
      syncedAt: new Date().toISOString(),
      posts: mergeCalendarPosts(remotePosts, local.posts),
    });
    await writeJson("calendar.json", merged);
    return merged;
  } catch {
    return local;
  }
}

async function syncPostToAirtable(post) {
  const payload = { fields: buildAirtableFields(post) };
  if (post.airtableRecordId) {
    await airtableFetch(`${CONTENT_TABLE}/${post.airtableRecordId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return {
      ...post,
      airtableSyncedAt: new Date().toISOString(),
    };
  }

  const created = await airtableFetch(CONTENT_TABLE, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return {
    ...post,
    airtableRecordId: created.id,
    airtableSyncedAt: new Date().toISOString(),
  };
}

async function saveCalendarState(calendar, options = {}) {
  const normalized = normalizeCalendarState(calendar);
  let posts = normalized.posts;

  if (AIRTABLE_TOKEN && options.syncAirtable !== false) {
    const syncedPosts = [];
    for (const post of posts) {
      try {
        syncedPosts.push(await syncPostToAirtable(post));
      } catch {
        syncedPosts.push(post);
      }
    }
    posts = syncedPosts;
  }

  const payload = normalizeCalendarState({
    ...normalized,
    sourceOfTruth: AIRTABLE_TOKEN ? "airtable+local-cache" : "local-cache",
    syncedAt: new Date().toISOString(),
    posts,
  });
  await writeJson("calendar.json", payload);
  return payload;
}

async function maybeArchiveStrategyToAirtable(strategyText, title) {
  if (!AIRTABLE_TOKEN || !strategyText) return;
  try {
    await airtableFetch(IDEAS_TABLE, {
      method: "POST",
      body: JSON.stringify({
        fields: {
          Idea: title,
          Category: "Marketing Strategy",
          Summary: strategyText.slice(0, 800),
          Source: "Marketing Agent API",
          Status: "Active",
          "Captured At": new Date().toISOString(),
        },
      }),
    });
  } catch {
    // Keep API deterministic even when Airtable writeback fails.
  }
}

async function getAutonomyState() {
  const existing = await readJson("autonomy-state.json");
  return mergeAutonomyState(existing);
}

/** Flip intakeLive when MARKETING_GO_LIVE_AT / scheduledGoLiveAt is in the past. */
async function applyScheduledGoLiveIfDue() {
  const state = await getAutonomyState();
  if (state.intakeLive || envForcesIntakeLive()) return state;
  const dueAt = state.scheduledGoLiveAt;
  if (!dueAt || !Number.isFinite(Date.parse(dueAt))) return state;
  if (Date.now() < Date.parse(dueAt)) return state;
  return setAutonomyState({
    intakeLive: true,
    goLiveAt: new Date().toISOString(),
    intakePauseReason: "",
  });
}

async function setAutonomyState(update = {}) {
  const current = await getAutonomyState();
  const next = {
    ...current,
    ...update,
    hardStops: {
      ...current.hardStops,
      ...((update && update.hardStops) || {}),
    },
    updatedAt: new Date().toISOString(),
  };
  await writeJson("autonomy-state.json", next);
  return next;
}

async function recordAutonomyHeartbeat(summary = {}) {
  const payload = {
    at: new Date().toISOString(),
    summary: {
      ran: summary.ran || {},
      queuedForApproval: summary.queuedForApproval || {},
      next: summary.next || "",
    },
  };

  try {
    await writeJson("autonomy-heartbeat.json", payload);
    await setAutonomyState({
      ...(summary.ran?.workflow === "daily-content-radar"
        ? { lastDailyPulseAt: payload.at }
        : {}),
      lastSummaryAt: payload.at,
      lastSummaryOk: true,
    });
    return { ok: true, payload };
  } catch (err) {
    await setAutonomyState({ lastSummaryOk: false });
    return { ok: false, error: String(err) };
  }
}

async function enqueueDraftsIfLive(req, posts, options = {}) {
  const autonomy = await getAutonomyState();
  const intakeMode = resolveIntakeMode({
    autonomy,
    dryRunRequested: dryRunRequested(req),
  });

  if (!intakeMode.enqueue || posts.length === 0) {
    return {
      enqueued: false,
      intakeMode: intakeMode.mode,
      reason: intakeMode.reason,
      drafts: posts,
      calendar: null,
    };
  }

  const calendar = await appendQueuePosts(posts, options);
  return {
    enqueued: true,
    intakeMode: intakeMode.mode,
    reason: intakeMode.reason,
    drafts: posts,
    calendar,
  };
}

async function appendQueuePosts(posts, options = {}) {
  const calendar = await loadCalendarState();
  const merged = await saveCalendarState(
    {
      ...calendar,
      posts: [
        ...(options.prepend ? posts : calendar.posts),
        ...(options.prepend ? calendar.posts : posts),
      ],
    },
    options,
  );
  return merged;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health
app.get("/health", async (_req, res) => {
  const autonomy = await getAutonomyState();
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    intakeLive: autonomy.intakeLive || envForcesIntakeLive(),
    intakeMode:
      autonomy.intakeLive || envForcesIntakeLive() ? "live" : "paused",
  });
});

app.get("/autonomy/status", async (_req, res) => {
  const state = await applyScheduledGoLiveIfDue();
  const heartbeat =
    (await readJson("autonomy-heartbeat.json")) ?? DEFAULT_AUTONOMY_HEARTBEAT;
  res.json({ state, heartbeat });
});

app.post("/autonomy/heartbeat", async (req, res) => {
  const outcome = await recordAutonomyHeartbeat(req.body?.summary || {});
  if (!outcome.ok) {
    return res.status(500).json({ ok: false, error: outcome.error });
  }
  res.json({ ok: true, heartbeat: outcome.payload });
});

/** Turn on real queue intake. Jen-only gate before Monday go-live. */
app.post("/autonomy/go-live", async (req, res) => {
  const { confirm, effectiveAt } = req.body || {};
  if (confirm !== "go-live") {
    return res.status(400).json({
      error: 'Body must include { "confirm": "go-live" }',
      intakeLive: false,
    });
  }
  const token = process.env.MARKETING_GO_LIVE_TOKEN;
  if (!token) {
    return res.status(503).json({ error: "go-live token not configured" });
  }
  if (req.headers["x-marketing-go-live"] !== token) {
    return res
      .status(401)
      .json({ error: "Missing or invalid x-marketing-go-live header" });
  }
  const at = effectiveAt
    ? new Date(effectiveAt).toISOString()
    : new Date().toISOString();
  const state = await setAutonomyState({
    intakeLive: true,
    goLiveAt: at,
    intakePauseReason: "",
  });
  await logAgentActivity("Autonomy", `intake go-live at ${at}`, "completed");
  res.json({
    ok: true,
    message:
      "Marketing intake is live — daily pulse will enqueue real drafts to the approval queue.",
    state,
  });
});

app.post("/autonomy/pause-intake", async (req, res) => {
  const reason =
    String(req.body?.reason || "").trim() ||
    "Intake paused manually — drafts will not enter the approval queue.";
  const state = await setAutonomyState({
    intakeLive: false,
    intakePauseReason: reason,
  });
  await logAgentActivity("Autonomy", "intake paused", "completed");
  res.json({ ok: true, state });
});

/**
 * Archive pending queue items before go-live so the Approval Queue starts clean.
 * Only allowed while intake is paused.
 */
app.post("/autonomy/prepare-go-live", async (req, res) => {
  const autonomy = await getAutonomyState();
  if (autonomy.intakeLive || envForcesIntakeLive()) {
    return res.status(409).json({
      error:
        "Pause intake before archiving (POST /autonomy/pause-intake) or call while intakeLive is false.",
    });
  }
  const calendar = await loadCalendarState();
  const posts = calendar?.posts ?? [];
  const now = new Date().toISOString();
  let archived = 0;
  for (const post of posts) {
    if (post.status === "pending") {
      post.status = "archived-pre-golive";
      post.archivedAt = now;
      archived += 1;
    }
  }
  await saveCalendarState({ ...calendar, posts });
  await logAgentActivity(
    "Autonomy",
    `archived ${archived} pre-go-live pending drafts`,
    "completed",
  );
  res.json({
    ok: true,
    archived,
    message:
      archived > 0
        ? `${archived} pending item(s) moved to archived-pre-golive. Call POST /autonomy/go-live when ready.`
        : "No pending items to archive.",
  });
});

// Accounts
app.get("/accounts", async (_req, res) => {
  const data = await readJson("accounts.json");
  res.json(data ?? DEFAULT_ACCOUNTS);
});

// OAuth placeholders
const SETUP_URLS = {
  linkedin: "https://developer.linkedin.com",
  twitter: "https://developer.twitter.com",
  instagram: "https://developers.facebook.com",
  facebook: "https://developers.facebook.com",
};

app.get("/auth/:platform/start", (req, res) => {
  const { platform } = req.params;
  const setupUrl = SETUP_URLS[platform] ?? "https://developers.meta.com";
  res.json({
    message: "OAuth not configured",
    platform,
    setupUrl,
    instructions: `To enable ${platform} posting, create a developer app at ${setupUrl} and set ANTHROPIC_API_KEY + platform credentials in your .env file.`,
  });
});

app.get("/auth/:platform/callback", (req, res) => {
  const { platform } = req.params;
  res.json({
    message: `OAuth callback placeholder for ${platform}. Implement token exchange here once credentials are configured.`,
  });
});

// KPIs
app.get("/kpis", async (_req, res) => {
  const [calendar, accounts] = await Promise.all([
    loadCalendarState(),
    readJson("accounts.json"),
  ]);
  const kpis = buildKpis(calendar, accounts ?? DEFAULT_ACCOUNTS);
  res.json({
    summary: kpis,
    dataSource: AIRTABLE_TOKEN ? "airtable+local-cache" : "local-cache",
  });
});

// Strategy
app.get("/strategy", async (_req, res) => {
  const data = await loadStrategyState();
  const playbooks = await loadMarketingPlaybooks();
  res.json({
    ...data,
    playbookSources: playbooks.map((entry) => entry.file),
  });
});

app.get("/strategy/recommendations", async (_req, res) => {
  const data = await readJson("strategy-recommendations.json");
  res.json(data ?? DEFAULT_STRATEGY_RECOMMENDATIONS);
});

app.post("/strategy/run", async (_req, res) => {
  try {
    const [strategy, calendar, accounts] = await Promise.all([
      loadStrategyState(),
      loadCalendarState(),
      readJson("accounts.json"),
    ]);
    const playbook = await buildMarketingPlaybookContext();
    const kpis = buildKpis(calendar, accounts ?? DEFAULT_ACCOUNTS);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system:
        "You are the branded+Flow Marketing Strategy Agent. Jennifer is the founder of branded+Flow, a brand and automation company for custom home builders building $5M+ homes. Your job is to analyze marketing performance data and suggest specific, actionable strategy adjustments. Be direct, specific, data-driven. No agency-speak. No fluff. Return a JSON object with a 'recommendations' array. Each item has: title (string), rationale (string, 2-3 sentences max), priority ('high' | 'medium' | 'low').",
      messages: [
        {
          role: "user",
          content: `Analyze this strategy and KPI data, then return 3 actionable recommendations as JSON.\n\nCurrent Strategy:\n${JSON.stringify(strategy, null, 2)}\n\nKPI Data:\n${JSON.stringify(kpis, null, 2)}\n\n${playbook ? `Approved playbook context:\n${playbook}\n\n` : ""}Respond with only valid JSON: { "recommendations": [...] }`,
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "{}";
    const parsed = extractJson(text, DEFAULT_STRATEGY_RECOMMENDATIONS);

    await writeJson("strategy-recommendations.json", parsed);
    await maybeArchiveStrategyToAirtable(
      JSON.stringify(parsed.recommendations || [], null, 2),
      `Marketing strategy recommendations — ${new Date().toLocaleDateString("en-US")}`,
    );
    await logAgentActivity(
      "Strategy Agent",
      "analyzed KPIs and updated recommendations",
      "completed",
    );

    res.json(parsed);
  } catch (err) {
    console.error("Strategy agent error:", err);
    await logAgentActivity("Strategy Agent", "run failed", "failed");
    res
      .status(500)
      .json({ error: "Strategy agent failed", details: String(err) });
  }
});

// Calendar
app.get("/calendar", async (_req, res) => {
  const data = await loadCalendarState();
  res.json(data);
});

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function spreadDates(count, platform) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(9, 0, 0, 0);
  const interval = Math.floor((7 * 24 * 60) / count);
  const platformOffset = {
    linkedin: 0,
    twitter: 30,
    instagram: 60,
    facebook: 90,
  };

  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setMinutes(
      d.getMinutes() + i * interval + (platformOffset[platform] ?? 0),
    );
    return d.toISOString();
  });
}

async function generateWeeklyCalendarPosts() {
  const strategy = await loadStrategyState();
  const playbook = await buildMarketingPlaybookContext();

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system:
      "You are the branded+Flow Content Writer Agent. Jennifer Cortez-Walters is the founder of branded+Flow — brand, website, and automation for custom home builders building $5M+ homes. Write posts that sound like Jennifer, not a brand account. Direct, conversational, founder voice. NEVER use: leverage, synergy, unlock, game-changer, seamless, robust, dive deep, in today's landscape. Posts should be specific and useful, not vague. Return a JSON object with a 'posts' array. Each post has: platform ('linkedin'|'twitter'|'instagram'|'facebook'), content (string), reasoning (string, 1 sentence on why this post for this platform).",
    messages: [
      {
        role: "user",
        content: `Generate a week of social content. Create exactly: 3 LinkedIn posts, 3 Twitter posts, 2 Instagram posts, 2 Facebook posts.\n\nContext:\n${JSON.stringify({ targetAudience: strategy?.targetAudience, coreMessage: strategy?.coreMessage, currentFocus: strategy?.currentFocus }, null, 2)}\n\n${playbook ? `Approved playbook context:\n${playbook}\n\n` : ""}Twitter max 280 chars. LinkedIn can be up to 1500 chars — use it for real substance.\n\nReturn only valid JSON: { "posts": [...] }`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "{}";
  const parsed = extractJson(text, { posts: [] });

  const platformCounts = {};
  const platformDates = {};

  return (parsed.posts ?? []).map((p) => {
    if (!platformCounts[p.platform]) {
      platformCounts[p.platform] = 0;
      const counts = { linkedin: 3, twitter: 3, instagram: 2, facebook: 2 };
      platformDates[p.platform] = spreadDates(
        counts[p.platform] ?? 2,
        p.platform,
      );
    }
    const idx = platformCounts[p.platform];
    platformCounts[p.platform]++;
    return normalizeQueueItem({
      ...p,
      id: makeId(),
      scheduledAt: platformDates[p.platform][idx] ?? new Date().toISOString(),
      status: "pending",
      source: "calendar-generator",
    });
  });
}

app.post("/calendar/generate", async (req, res) => {
  try {
    const postsWithIds = await generateWeeklyCalendarPosts();
    const outcome = await enqueueDraftsIfLive(req, postsWithIds, {
      prepend: false,
    });
    await logAgentActivity(
      "Content Writer",
      outcome.enqueued
        ? `drafted ${postsWithIds.length} posts across 4 platforms`
        : `drafted ${postsWithIds.length} posts (dry-run / intake paused)`,
      "completed",
    );

    res.json({
      posts: postsWithIds,
      enqueued: outcome.enqueued,
      intakeMode: outcome.intakeMode,
      message: outcome.enqueued ? undefined : outcome.reason,
    });
  } catch (err) {
    console.error("Calendar generate error:", err);
    await logAgentActivity(
      "Content Writer",
      "content generation failed",
      "failed",
    );
    res
      .status(500)
      .json({ error: "Calendar generation failed", details: String(err) });
  }
});

// Queue
app.get("/queue", async (req, res) => {
  const calendar = await loadCalendarState();
  const requestedStatuses = String(
    req.query.status ||
      "pending,approved,approved-pending-publish,publish-blocked",
  )
    .split(",")
    .map((status) => status.trim())
    .filter(Boolean);
  const posts = (calendar?.posts ?? [])
    .filter((p) => requestedStatuses.includes(p.status))
    .sort(
      (a, b) =>
        new Date(a.scheduledAt || a.createdAt) -
        new Date(b.scheduledAt || b.createdAt),
    );
  res.json({ queue: posts });
});

app.post("/queue/generate", async (req, res) => {
  // If body has explicit content (from Composer), add as a single post
  const { platform, content, scheduledAt, publishNow } = req.body ?? {};

  if (content && platform) {
    const newPost = normalizeQueueItem({
      id: makeId(),
      platform,
      content,
      scheduledAt: scheduledAt ?? new Date(Date.now() + 3600000).toISOString(),
      status: "pending",
      source: "composer",
      publishRequestedAt: publishNow ? new Date().toISOString() : null,
    });
    const outcome = await enqueueDraftsIfLive(req, [newPost], {
      prepend: false,
    });
    await logAgentActivity(
      "Composer",
      outcome.enqueued
        ? `added ${platform} post to queue`
        : `composer draft (not queued — intake paused)`,
      "completed",
    );
    return res.json({
      queue: outcome.enqueued ? [newPost] : [],
      drafts: [newPost],
      enqueued: outcome.enqueued,
      intakeMode: outcome.intakeMode,
      message: outcome.enqueued ? "Post added to queue." : outcome.reason,
    });
  }

  // Otherwise generate the weekly draft queue directly.
  try {
    const generatedPosts = await generateWeeklyCalendarPosts();
    const pendingPosts = generatedPosts.map((post) =>
      normalizeQueueItem({ ...post, status: "pending" }),
    );
    const outcome = await enqueueDraftsIfLive(req, pendingPosts, {
      prepend: false,
    });
    await logAgentActivity(
      "Content Writer",
      outcome.enqueued
        ? `queued ${pendingPosts.length} posts`
        : `weekly queue dry-run (${pendingPosts.length})`,
      "completed",
    );
    res.json({
      queue: outcome.enqueued ? pendingPosts : [],
      drafts: pendingPosts,
      enqueued: outcome.enqueued,
      intakeMode: outcome.intakeMode,
    });
  } catch (err) {
    console.error("Queue generate error:", err);
    await logAgentActivity(
      "Content Writer",
      "queue generation failed",
      "failed",
    );
    res
      .status(500)
      .json({ error: "Queue generation failed", details: String(err) });
  }
});

app.patch("/queue/:id", async (req, res) => {
  const { id } = req.params;
  const { action, content } = req.body ?? {};

  const calendar = await loadCalendarState();
  const posts = calendar?.posts ?? [];
  const idx = posts.findIndex((p) => p.id === id);

  if (idx === -1) return res.status(404).json({ error: "Post not found" });

  const post = posts[idx];
  if (action === "approve") {
    posts[idx] = normalizeQueueItem({
      ...post,
      status: "approved-pending-publish",
      approvedAt: new Date().toISOString(),
      publishBlockedReason: "",
    });
    await logAgentActivity(
      "Review",
      `approved ${post.platform} post`,
      "completed",
    );
  } else if (action === "reject") {
    posts[idx] = normalizeQueueItem({
      ...post,
      status: "rejected",
      rejectedAt: new Date().toISOString(),
    });
    await logAgentActivity(
      "Review",
      `rejected ${post.platform} post`,
      "completed",
    );
  } else if (action === "edit" && content) {
    posts[idx] = normalizeQueueItem({
      ...post,
      content,
      status: "approved-pending-publish",
      approvedAt: new Date().toISOString(),
      publishBlockedReason: "",
    });
    await logAgentActivity(
      "Review",
      `edited and approved ${post.platform} post`,
      "completed",
    );
  }

  await saveCalendarState({ ...calendar, posts });
  res.json(posts[idx]);
});

app.post("/queue/:id/publish", async (req, res) => {
  const { id } = req.params;
  const { confirmManualPublish = false } = req.body ?? {};
  const accounts = await readJson("accounts.json");
  const calendar = await loadCalendarState();
  const posts = calendar?.posts ?? [];
  const idx = posts.findIndex((p) => p.id === id);

  if (idx === -1) return res.status(404).json({ error: "Post not found" });

  const post = posts[idx];
  if (
    !["approved", "approved-pending-publish", "publish-blocked"].includes(
      post.status,
    )
  ) {
    return res
      .status(409)
      .json({ error: "Post must be approved before publish." });
  }

  if (post.platform === "blog") {
    const blog = (await readJson("blog-posts.json")) ?? DEFAULT_BLOG;
    const published = {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      tags: post.tags || [],
      body_markdown: post.content,
      angle: post.angle,
      publishedAt: new Date().toISOString(),
    };
    const existingIdx = blog.posts.findIndex(
      (entry) => entry.slug === published.slug,
    );
    if (existingIdx >= 0) blog.posts[existingIdx] = published;
    else blog.posts.unshift(published);
    await writeJson("blog-posts.json", blog);
    posts[idx] = normalizeQueueItem({
      ...post,
      status: "published",
      publishedAt: published.publishedAt,
      publishBlockedReason: "",
    });
    await saveCalendarState({ ...calendar, posts });
    await logAgentActivity(
      "Publisher",
      `published blog post ${post.slug}`,
      "completed",
    );
    return res.json({
      published: true,
      message: "Blog post published to local blog store.",
      post: posts[idx],
    });
  }

  const accountConnected = (accounts?.accounts ?? []).find(
    (a) => a.platform === post.platform && a.connected,
  );
  const blockedReason = !accountConnected
    ? "Connect the platform account before publishing."
    : !CONNECTOR_PUBLISHING_ENABLED
      ? "Live connector publishing is not enabled in this environment."
      : "Manual confirmation is required because no deterministic social publisher is installed here.";

  if (blockedReason && !confirmManualPublish) {
    posts[idx] = normalizeQueueItem({
      ...post,
      status: "publish-blocked",
      publishBlockedAt: new Date().toISOString(),
      publishBlockedReason: blockedReason,
    });
    await saveCalendarState({ ...calendar, posts });
    await logAgentActivity(
      "Publisher",
      `blocked ${post.platform} publish for ${post.id}`,
      "completed",
    );
    return res.status(409).json({
      published: false,
      blocked: true,
      reason: blockedReason,
      post: posts[idx],
    });
  }

  posts[idx] = normalizeQueueItem({
    ...post,
    status: "published",
    publishedAt: new Date().toISOString(),
    publishBlockedReason: "",
  });
  await saveCalendarState({ ...calendar, posts });
  await logAgentActivity(
    "Publisher",
    `published ${post.platform} post`,
    "completed",
  );
  res.json({
    published: true,
    message: confirmManualPublish
      ? `Manually confirmed ${post.platform} publish.`
      : `Published ${post.platform} post.`,
    post: posts[idx],
  });
});

// Composer
app.post("/composer/generate", async (req, res) => {
  const { platform, topic, tone } = req.body ?? {};

  if (!platform || !topic) {
    return res.status(400).json({ error: "platform and topic are required" });
  }

  const limits = {
    linkedin: 3000,
    twitter: 280,
    instagram: 2200,
    facebook: 63206,
  };
  const limit = limits[platform] ?? 3000;

  try {
    const [strategy, playbook] = await Promise.all([
      loadStrategyState(),
      buildMarketingPlaybookContext(),
    ]);
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: `You are writing social media content for Jennifer Cortez-Walters, founder of branded+Flow. branded+Flow builds brand + website + automation systems for custom home builders constructing $5M+ homes. Jennifer's voice is: direct, specific, conversational — she's a founder not a brand manager. NEVER use: leverage, synergy, unlock, game-changer, seamless, robust, dive deep, in today's landscape, space (as in "in the builder space"). Platform: ${platform}. Character limit: ${limit}. Tone: ${tone ?? "direct and helpful"}. Return only the post content, no commentary.`,
      messages: [
        {
          role: "user",
          content: `Write a ${platform} post about: ${topic}\n\nStrategy context:\n${JSON.stringify({ targetAudience: strategy.targetAudience, coreMessage: strategy.coreMessage, currentFocus: strategy.currentFocus }, null, 2)}\n\n${playbook ? `Approved playbook context:\n${playbook}` : ""}`,
        },
      ],
    });

    const content =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";
    await logAgentActivity(
      "Content Writer",
      `drafted ${platform} post on "${topic}"`,
      "completed",
    );

    res.json({ content, characterCount: content.length, platform });
  } catch (err) {
    console.error("Composer generate error:", err);
    await logAgentActivity(
      "Content Writer",
      "draft generation failed",
      "failed",
    );
    res.status(500).json({ error: "Generation failed", details: String(err) });
  }
});

// Analytics
app.get("/analytics", async (req, res) => {
  const range = req.query.range ?? "30d";
  const [calendar, blog] = await Promise.all([
    loadCalendarState(),
    readJson("blog-posts.json"),
  ]);
  res.json(buildAnalytics(calendar, blog ?? DEFAULT_BLOG, range));
});

// Agents status
app.get("/agents/status", async (_req, res) => {
  const data = await readJson("agent-activity.json");
  res.json(data ?? DEFAULT_AGENT_ACTIVITY);
});

// ─── Content Lead Radar ────────────────────────────────────────────────────────
// Daily autonomous content pipeline. n8n cron hits /radar/scan at 6am PT, then
// /radar/synthesize. Drafts land in the queue; Jen approves.

app.get("/radar/signals", async (_req, res) => {
  const data = await readJson("signals.json");
  res.json(data ?? DEFAULT_SIGNALS);
});

app.get("/radar/sources", (_req, res) => {
  res.json(SIGNAL_SOURCES);
});

app.post("/radar/scan", async (_req, res) => {
  try {
    await applyScheduledGoLiveIfDue();
    const signals = await aggregateDailySignals();
    const payload = { signals, lastScanAt: new Date().toISOString() };
    await writeJson("signals.json", payload);
    await logAgentActivity(
      "Content Radar",
      `scanned ${signals.length} signals`,
      "completed",
    );
    res.json({
      ok: true,
      count: signals.length,
      lastScanAt: payload.lastScanAt,
    });
  } catch (err) {
    console.error("Radar scan error:", err);
    await logAgentActivity("Content Radar", "scan failed", "failed");
    res.status(500).json({ error: "Radar scan failed", details: String(err) });
  }
});

app.post("/radar/synthesize", async (req, res) => {
  try {
    const signalsData = await readJson("signals.json");
    const strategy = await loadStrategyState();
    const playbook = await buildMarketingPlaybookContext();
    const signals = signalsData?.signals || [];
    const autonomy = await getAutonomyState();
    const intakeMode = resolveIntakeMode({
      autonomy,
      dryRunRequested: dryRunRequested(req),
    });

    const result = await synthesizeContentPack(signals, strategy, playbook);

    const log = (await readJson("radar-log.json")) ?? DEFAULT_RADAR_LOG;
    log.runs.unshift({
      ranAt: new Date().toISOString(),
      signalsConsidered: signals.length,
      skipped: !!result.skip,
      reason: result.reason || null,
      angle: result.angle || null,
      intakeMode: intakeMode.mode,
      enqueued: false,
    });
    log.runs = log.runs.slice(0, 60);
    await writeJson("radar-log.json", log);

    if (result.skip) {
      await logAgentActivity(
        "Content Radar",
        `skipped day — ${result.reason}`,
        "completed",
      );
      return res.json({ ok: true, skipped: true, reason: result.reason });
    }

    // Push drafts into the existing calendar/approval queue.
    const now = new Date().toISOString();
    const pack = [];
    if (result.drafts?.blog) {
      pack.push(
        normalizeQueueItem({
          id: makeId(),
          platform: "blog",
          content: result.drafts.blog.body_markdown,
          title: result.drafts.blog.title,
          slug: result.drafts.blog.slug,
          excerpt: result.drafts.blog.excerpt,
          tags: result.drafts.blog.tags || [],
          status: "pending",
          createdAt: now,
          scheduledFor: null,
          source: "radar",
          angle: result.angle,
        }),
      );
    }
    if (result.drafts?.linkedin) {
      pack.push(
        normalizeQueueItem({
          id: makeId(),
          platform: "linkedin",
          content: result.drafts.linkedin.content,
          hashtags: result.drafts.linkedin.hashtags || [],
          status: "pending",
          createdAt: now,
          scheduledFor: null,
          source: "radar",
          angle: result.angle,
        }),
      );
    }
    if (result.drafts?.twitter) {
      pack.push(
        normalizeQueueItem({
          id: makeId(),
          platform: "twitter",
          content: result.drafts.twitter.content,
          isThread: !!result.drafts.twitter.is_thread,
          status: "pending",
          createdAt: now,
          scheduledFor: null,
          source: "radar",
          angle: result.angle,
        }),
      );
    }
    const enqueueOutcome = await enqueueDraftsIfLive(req, pack, {
      prepend: true,
    });
    log.runs[0].enqueued = enqueueOutcome.enqueued;
    await writeJson("radar-log.json", log);

    await logAgentActivity(
      "Content Radar",
      enqueueOutcome.enqueued
        ? `synthesized ${pack.length} drafts: "${result.angle?.headline || "untitled"}"`
        : `synthesized ${pack.length} drafts (not queued — ${intakeMode.mode})`,
      "completed",
    );

    res.json({
      ok: true,
      skipped: false,
      angle: result.angle,
      drafts: pack,
      enqueued: enqueueOutcome.enqueued,
      intakeMode: enqueueOutcome.intakeMode,
      message: enqueueOutcome.enqueued
        ? undefined
        : "Drafts generated for review only — intake paused until go-live.",
    });
  } catch (err) {
    console.error("Radar synthesize error:", err);
    await logAgentActivity("Content Radar", "synthesis failed", "failed");
    res
      .status(500)
      .json({ error: "Radar synthesis failed", details: String(err) });
  }
});

app.get("/radar/log", async (_req, res) => {
  const data = await readJson("radar-log.json");
  res.json(data ?? DEFAULT_RADAR_LOG);
});

// ─── Manual inputs (Jen-initiated, jump the queue) ─────────────────────────────

async function queueDraftsFromResult(req, result, source) {
  const now = new Date().toISOString();
  const pack = [];
  if (result.drafts?.blog) {
    pack.push(
      normalizeQueueItem({
        id: makeId(),
        platform: "blog",
        content: result.drafts.blog.body_markdown,
        title: result.drafts.blog.title,
        slug: result.drafts.blog.slug,
        excerpt: result.drafts.blog.excerpt,
        tags: result.drafts.blog.tags || [],
        status: "pending",
        createdAt: now,
        scheduledFor: null,
        source,
        angle: result.angle,
      }),
    );
  }
  if (result.drafts?.linkedin) {
    pack.push(
      normalizeQueueItem({
        id: makeId(),
        platform: "linkedin",
        content: result.drafts.linkedin.content,
        hashtags: result.drafts.linkedin.hashtags || [],
        status: "pending",
        createdAt: now,
        scheduledFor: null,
        source,
        angle: result.angle,
      }),
    );
  }
  if (result.drafts?.twitter) {
    pack.push(
      normalizeQueueItem({
        id: makeId(),
        platform: "twitter",
        content: result.drafts.twitter.content,
        isThread: !!result.drafts.twitter.is_thread,
        status: "pending",
        createdAt: now,
        scheduledFor: null,
        source,
        angle: result.angle,
      }),
    );
  }
  const outcome = await enqueueDraftsIfLive(req, pack, { prepend: true });
  return { pack, ...outcome };
}

app.post("/inputs/text", async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || String(text).trim().length < 30) {
      return res
        .status(400)
        .json({ error: "text field required (min 30 chars)" });
    }
    const [strategy, playbook] = await Promise.all([
      loadStrategyState(),
      buildMarketingPlaybookContext(),
    ]);
    const result = await draftFromSource({
      sourceType: "text-braindump",
      sourceText: text,
      strategy,
      playbook,
    });
    const outcome = await queueDraftsFromResult(req, result, "text-input");
    await logAgentActivity(
      "Content Input",
      outcome.enqueued
        ? `text brain-dump → ${outcome.pack.length} drafts`
        : `text brain-dump → ${outcome.pack.length} drafts (not queued)`,
      "completed",
    );
    res.json({
      ok: true,
      angle: result.angle,
      drafts: outcome.pack,
      enqueued: outcome.enqueued,
      intakeMode: outcome.intakeMode,
      message: outcome.enqueued ? undefined : outcome.reason,
    });
  } catch (err) {
    console.error("Text input error:", err);
    await logAgentActivity("Content Input", "text input failed", "failed");
    res.status(500).json({ error: String(err) });
  }
});

app.post("/inputs/youtube", async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: "url field required" });
    const { videoId, text } = await fetchYoutubeTranscript(url);
    const [strategy, playbook] = await Promise.all([
      loadStrategyState(),
      buildMarketingPlaybookContext(),
    ]);
    const result = await draftFromSource({
      sourceType: "youtube-transcript",
      sourceText: text,
      sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
      strategy,
      playbook,
    });
    const outcome = await queueDraftsFromResult(req, result, "youtube-input");
    await logAgentActivity(
      "Content Input",
      outcome.enqueued
        ? `YouTube ${videoId} → ${outcome.pack.length} drafts`
        : `YouTube ${videoId} → ${outcome.pack.length} drafts (not queued)`,
      "completed",
    );
    res.json({
      ok: true,
      videoId,
      angle: result.angle,
      drafts: outcome.pack,
      enqueued: outcome.enqueued,
      intakeMode: outcome.intakeMode,
      message: outcome.enqueued ? undefined : outcome.reason,
    });
  } catch (err) {
    console.error("YouTube input error:", err);
    await logAgentActivity("Content Input", "YouTube input failed", "failed");
    res.status(500).json({ error: String(err) });
  }
});

// ─── Daily Video Posting (AI-at-50 series) ────────────────────────────────────
// Bridges the marketing-agent queue to the daily-video-post MCP. The MCP owns
// caption drafting and platform posting; this layer owns Hub approval + queue UX.

const MCP_SERVER_URL =
  process.env.MCP_SERVER_URL || "https://brandedflow.onrender.com";
const MCP_SERVER_KEY =
  process.env.MCP_SERVER_KEY || process.env.BRANDEDFLOW_MCP_API_KEY || "";
const VIDEO_PLATFORMS = [
  "linkedin",
  "instagram",
  "youtube",
  "facebook",
  "tiktok",
];

async function callDailyVideoMCP(action, params = {}) {
  const res = await fetch(`${MCP_SERVER_URL}/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(MCP_SERVER_KEY ? { "X-API-Key": MCP_SERVER_KEY } : {}),
    },
    body: JSON.stringify({
      automation: "daily-video-post",
      params: { action, ...params },
    }),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { ok: false, error: `Non-JSON response: ${text.slice(0, 200)}` };
  }
  if (!res.ok) data.ok = false;
  return data;
}

function captionForPlatform(captions, platform) {
  if (platform === "youtube") {
    const t = captions.youtube?.title || "";
    const d = captions.youtube?.description || "";
    return `${t}\n\n${d}`.trim();
  }
  return captions[platform] || "";
}

// POST /inputs/video — entry point used by the iOS Shortcut webhook.
// Body: { video_url, day_number, video_description }
// Drafts captions via the MCP, then queues one calendar item per platform.
app.post("/inputs/video", async (req, res) => {
  try {
    const { video_url, day_number, video_description } = req.body || {};
    if (!video_url || day_number === undefined || !video_description) {
      return res.status(400).json({
        error: "video_url, day_number, and video_description are required",
      });
    }

    const draft = await callDailyVideoMCP("draft", {
      video_url,
      day_number: Number(day_number),
      video_description,
    });
    if (!draft.ok) {
      await logAgentActivity(
        "Daily Video",
        `draft failed: ${draft.error || "unknown"}`,
        "failed",
      );
      return res.status(502).json({
        error: draft.error || "Caption drafting failed",
        detail: draft,
      });
    }

    const calendar = await loadCalendarState();
    const posts = calendar?.posts ?? [];
    const baseTitle = `Day ${day_number} — AI at 50`;

    for (const platform of VIDEO_PLATFORMS) {
      posts.unshift(
        normalizeQueueItem({
          id: makeId(),
          platform,
          status: "pending",
          source: "daily-video-input",
          title: baseTitle,
          content: captionForPlatform(draft.captions, platform),
          videoUrl: video_url,
          videoRecordId: draft.record_id || null,
          videoDayNumber: Number(day_number),
          videoDescription: video_description,
          createdAt: new Date().toISOString(),
        }),
      );
    }

    await saveCalendarState({ ...calendar, posts });
    await logAgentActivity(
      "Daily Video",
      `Day ${day_number} → 5 drafts queued`,
      "completed",
    );

    res.json({
      ok: true,
      record_id: draft.record_id,
      queued: VIDEO_PLATFORMS,
      captions: draft.captions,
    });
  } catch (err) {
    console.error("Video input error:", err);
    await logAgentActivity("Daily Video", "video input failed", "failed");
    res.status(500).json({ error: String(err) });
  }
});

// POST /inputs/video/publish/:id — publishes ONE queued video draft via the MCP.
// Used by the cron worker (every 15 min) and by manual "publish now" actions.
// The existing /queue/:id/publish path stays for non-video posts.
app.post("/inputs/video/publish/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const calendar = await loadCalendarState();
    const posts = calendar?.posts ?? [];
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1)
      return res.status(404).json({ error: "queue item not found" });

    const item = posts[idx];
    if (!item.videoRecordId) {
      return res
        .status(400)
        .json({ error: "Not a video queue item (no videoRecordId)" });
    }
    if (!VIDEO_PLATFORMS.includes(item.platform)) {
      return res
        .status(400)
        .json({ error: `Unsupported video platform: ${item.platform}` });
    }
    if (item.status === "published") {
      return res.json({ ok: true, alreadyPublished: true, post: item });
    }

    const result = await callDailyVideoMCP("post", {
      record_id: item.videoRecordId,
      platform: item.platform,
    });

    const update = {
      ...item,
      lastAttemptAt: new Date().toISOString(),
    };
    if (result.ok) {
      update.status = "published";
      update.publishedAt = new Date().toISOString();
      if (result.post_url) update.postUrl = result.post_url;
      if (result.post_id) update.postId = result.post_id;
    } else if (result.manual_required) {
      update.status = "manual-required";
      update.publishBlockedReason = result.error || "Manual post required";
    } else {
      update.status = "publish-blocked";
      update.publishBlockedAt = new Date().toISOString();
      update.publishBlockedReason = result.error || "Posting failed";
    }
    posts[idx] = normalizeQueueItem(update);
    await saveCalendarState({ ...calendar, posts });
    await logAgentActivity(
      "Daily Video",
      `${item.platform} ${result.ok ? "published" : "blocked"} (day ${item.videoDayNumber})`,
      result.ok ? "completed" : "failed",
    );

    res.json({ ok: !!result.ok, post: posts[idx], detail: result });
  } catch (err) {
    console.error("Video publish error:", err);
    res.status(500).json({ error: String(err) });
  }
});

// GET /inputs/video/due — cron-friendly: lists video queue items whose
// scheduledAt has passed and which are still 'pending' or 'approved'.
app.get("/inputs/video/due", async (_req, res) => {
  const calendar = await loadCalendarState();
  const posts = calendar?.posts ?? [];
  const now = new Date();
  const due = posts.filter(
    (p) =>
      p.videoRecordId &&
      VIDEO_PLATFORMS.includes(p.platform) &&
      ["approved", "pending"].includes(p.status) &&
      p.scheduledAt &&
      new Date(p.scheduledAt) <= now,
  );
  res.json({ ok: true, count: due.length, posts: due });
});

// ─── Blog (dynamic, runtime fetch from website) ────────────────────────────────

app.get("/blog", async (_req, res) => {
  const data = (await readJson("blog-posts.json")) ?? DEFAULT_BLOG;
  // Public shape — omit raw markdown from list view for weight.
  const index = (data.posts || []).map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    tags: p.tags || [],
    publishedAt: p.publishedAt,
  }));
  res.json({ posts: index });
});

app.get("/blog/:slug", async (req, res) => {
  const data = (await readJson("blog-posts.json")) ?? DEFAULT_BLOG;
  const post = (data.posts || []).find((p) => p.slug === req.params.slug);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

// ─── Approvals ─────────────────────────────────────────────────────────────────
// Approving a post moves it toward publish.
// Publishing stays separate so approval remains the hard gate.

app.post("/approvals/:id", async (req, res) => {
  try {
    const { action = "approve", notes = "" } = req.body || {};
    const calendar = await loadCalendarState();
    const idx = calendar.posts.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Draft not found" });

    const draft = normalizeQueueItem(calendar.posts[idx]);
    const now = new Date().toISOString();

    if (action === "reject") {
      calendar.posts[idx] = normalizeQueueItem({
        ...draft,
        status: "rejected",
        rejectedAt: now,
        rejectionNotes: notes,
      });
      await saveCalendarState(calendar);
      await logAgentActivity(
        "Approval",
        `rejected ${draft.platform} draft ${draft.id}`,
        "completed",
      );
      return res.json({ ok: true, status: "rejected" });
    }

    calendar.posts[idx] = normalizeQueueItem({
      ...draft,
      status: "approved-pending-publish",
      approvedAt: now,
      approvalNotes: notes,
      publishBlockedReason: "",
    });
    await saveCalendarState(calendar);
    await logAgentActivity(
      "Approval",
      `approved ${draft.platform} draft ${draft.id}`,
      "completed",
    );

    res.json({ ok: true, status: calendar.posts[idx].status });
  } catch (err) {
    console.error("Approval error:", err);
    res.status(500).json({ error: String(err) });
  }
});

// ─── Start ─────────────────────────────────────────────────────────────────────

async function start() {
  await ensureDataFiles();
  await logAgentActivity("System", "API server started", "completed");
  app.listen(PORT, () => {
    console.log(`🤖 BF Marketing Agent API running on port ${PORT}`);
  });
}

start().catch(console.error);
