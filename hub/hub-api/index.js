#!/usr/bin/env node
/**
 * BrandedFlow Hub API
 * Aggregates tasks, proxies MCP automations, and serves daily brief data.
 */

import express from "express";
import cors from "cors";
import { readFile, writeFile, mkdir, readdir, stat } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { spawn } from "child_process";
import { fetchTasks as fetchSourceTasks, setTaskStatus as setSourceTaskStatus } from "./sources/tasks-source.js";
import { fetchComms as fetchSourceComms } from "./sources/comms-source.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");
const REPO_ROOT = path.resolve(__dirname, "../..");
const requireFromRepo = createRequire(import.meta.url);
const PORT = process.env.PORT || process.env.HUB_API_PORT || 4001;

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "https://brandedflow.onrender.com";
const MCP_API_KEYS = (process.env.MCP_API_KEYS || process.env.MCP_API_KEY || "")
  .split(",")
  .map((k) => k.trim())
  .filter(Boolean);
const N8N_URL = (process.env.N8N_URL || "").replace(/\/$/, "");
const N8N_API_KEY = process.env.N8N_API_KEY || "";

const SECOND_BRAIN_BASE_ID =
  process.env.SECOND_BRAIN_BASE_ID || "appo0fo9e26CWx6oe";
const SECOND_BRAIN_TABLE_ID =
  process.env.SECOND_BRAIN_TABLE_ID || "tblum7DVw4OKXROpw";
const AIRTABLE_PERSONAL_ACCESS_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN || process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN || process.env.AIRTABLE_API_KEY || "";
const N8N_CAPTURE_WEBHOOK_URL = (process.env.N8N_CAPTURE_WEBHOOK_URL || "").replace(/\/$/, "");

const DATA_DIR = process.env.HUB_DATA_DIR || path.join(__dirname, "data");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");
const STATUS_OVERRIDES_FILE = path.join(DATA_DIR, "status-overrides.json");
const LINKEDIN_DRAFTS_FILE = path.join(DATA_DIR, "linkedin-drafts.json");
const SALES_AGENT_DATA_DIR = path.join(REPO_ROOT, "business-os", "sales", "sales-agent-api", "data");
const SALES_AGENT_LEADS_FILE = path.join(SALES_AGENT_DATA_DIR, "leads.json");
const MARKETING_AGENT_DATA_DIR = path.join(REPO_ROOT, "business-os", "marketing", "marketing-agent-api", "data");
const MARKETING_CALENDAR_FILE = path.join(MARKETING_AGENT_DATA_DIR, "calendar.json");
const MARKETING_SIGNALS_FILE = path.join(MARKETING_AGENT_DATA_DIR, "signals.json");
const MARKETING_BLOG_POSTS_FILE = path.join(MARKETING_AGENT_DATA_DIR, "blog-posts.json");
const SALES_PLAN_TEXT_PATH = path.join(ROOT_DIR, "company", "sales", "branded_flow_sales_plan.txt");
const SALES_PLAN_PDF_PATH = path.join(ROOT_DIR, "company", "sales", "branded_flow_sales_plan.pdf");
const MARKETING_PLAN_TEXT_PATH = path.join(
  ROOT_DIR,
  "company",
  "sales",
  "marketing",
  "branded_flow_marketing_strategy.txt"
);
const MARKETING_PLAN_PDF_PATH = path.join(
  ROOT_DIR,
  "company",
  "sales",
  "marketing",
  "branded_flow_marketing_strategy.pdf"
);
const RESEARCH_DIR = path.join(ROOT_DIR, "business-os", "sales", "research");
const AGENT_RUN_TIMEOUT_MS = Number(process.env.AGENT_RUN_TIMEOUT_MS || 8 * 60 * 1000);
const AGENT_AUTORUN_ENABLED = String(process.env.AGENT_AUTORUN_ENABLED || "false").toLowerCase() === "true";
const AGENT_AUTORUN_TARGETS = (process.env.AGENT_AUTORUN_TARGETS || "sales,marketing")
  .split(",")
  .map((v) => v.trim().toLowerCase())
  .filter(Boolean);
const AGENT_AUTORUN_DEFAULT_MINUTES = Math.max(5, Number(process.env.AGENT_AUTORUN_DEFAULT_MINUTES || 180));
const AGENT_AUTORUN_RUN_ON_START = String(process.env.AGENT_AUTORUN_RUN_ON_START || "true").toLowerCase() === "true";
const AGENT_RUNNERS = [
  {
    id: "administration",
    name: "Administration",
    scriptPath: path.join(REPO_ROOT, "business-os", "administration", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "communication", "status.json"),
  },
  {
    id: "finance",
    name: "Finance",
    scriptPath: path.join(REPO_ROOT, "business-os", "finance", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "finance", "status.json"),
  },
  {
    id: "marketing",
    name: "Marketing",
    scriptPath: path.join(REPO_ROOT, "business-os", "marketing", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "marketing", "status.json"),
  },
  {
    id: "operations",
    name: "Operations",
    scriptPath: path.join(REPO_ROOT, "business-os", "operations", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "operations", "status.json"),
  },
  {
    id: "sales",
    name: "Sales",
    scriptPath: path.join(REPO_ROOT, "business-os", "sales", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "sales", "status.json"),
  },
  {
    id: "comms",
    name: "Receptionist",
    scriptPath: path.join(REPO_ROOT, "business-os", "comms", "run.js"),
    statusPath: path.join(REPO_ROOT, "hub", "outputs", "company", "comms", "status.json"),
  },
];

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

function runShell(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd || REPO_ROOT,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk || "");
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk || "");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout.trim());
        return;
      }
      reject(new Error(stderr.trim() || `${command} exited with code ${code}`));
    });
  });
}

// --- Tasks (in-memory with JSON file persistence) ---
let tasks = [];
let linkedinDrafts = [];
let marketingTodoAgents = [];
let activeAgentRun = null;
const agentSchedulerState = new Map();
const agentSchedulerTimers = [];

async function loadTasks() {
  try {
    if (existsSync(TASKS_FILE)) {
      const data = await readFile(TASKS_FILE, "utf-8");
      tasks = JSON.parse(data);
    } else {
      tasks = [];
    }
  } catch (e) {
    console.warn("Could not load tasks:", e.message);
    tasks = [];
  }
}

async function saveTasks() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
  } catch (e) {
    console.error("Could not save tasks:", e.message);
  }
}

// --- Dept status overrides (POSTed live by Cowork/Claude sessions; see hub/directives/hub-write.md) ---
let statusOverrides = {};

async function loadStatusOverrides() {
  try {
    if (existsSync(STATUS_OVERRIDES_FILE)) {
      const data = await readFile(STATUS_OVERRIDES_FILE, "utf-8");
      statusOverrides = JSON.parse(data);
    } else {
      statusOverrides = {};
    }
  } catch (e) {
    console.warn("Could not load status overrides:", e.message);
    statusOverrides = {};
  }
}

async function saveStatusOverrides() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(STATUS_OVERRIDES_FILE, JSON.stringify(statusOverrides, null, 2), "utf-8");
  } catch (e) {
    console.error("Could not save status overrides:", e.message);
  }
}

// Prefer the live-POSTed status unless the repo file landed after it (e.g. a fresher git deploy).
async function readAgentStatus(agent) {
  const override = statusOverrides[agent.id];
  if (override?.status) {
    let fileIsFresher = false;
    try {
      const mtime = (await stat(agent.statusPath)).mtimeMs;
      fileIsFresher = mtime > new Date(override.receivedAt).getTime();
    } catch {
      // no repo file — override stands
    }
    if (!fileIsFresher) return override.status;
  }
  return readJsonFileSafe(agent.statusPath);
}

async function loadLinkedinDrafts() {
  try {
    if (existsSync(LINKEDIN_DRAFTS_FILE)) {
      const data = await readFile(LINKEDIN_DRAFTS_FILE, "utf-8");
      linkedinDrafts = JSON.parse(data);
    } else {
      linkedinDrafts = [];
    }
  } catch (e) {
    console.warn("Could not load LinkedIn drafts:", e.message);
    linkedinDrafts = [];
  }
}

async function saveLinkedinDrafts() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(LINKEDIN_DRAFTS_FILE, JSON.stringify(linkedinDrafts, null, 2), "utf-8");
  } catch (e) {
    console.error("Could not save LinkedIn drafts:", e.message);
  }
}

// Rollover: incomplete tasks with dueDate < today get shown under "today" (or copied)
function getTasksForDate(dateStr) {
  const today = dateStr || new Date().toISOString().slice(0, 10);
  const overdue = tasks.filter((t) => !t.completed && t.dueDate < today);
  const forToday = tasks.filter((t) => t.dueDate === today);
  return [...overdue, ...forToday];
}

const HUB_WRITE_KEYS = (
  process.env.HUB_WRITE_KEYS ||
  [
    process.env.HUB_WRITE_KEY || "",
    ...(process.env.MCP_API_KEYS || "").split(","),
    process.env.MCP_API_KEY || "",
    process.env.N8N_API_KEY || "",
  ].join(",")
)
  .split(",")
  .map((k) => k.trim())
  .filter(Boolean);

function isIsoDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function normalizeDueDate(value) {
  if (isIsoDate(value)) return value;
  return new Date().toISOString().slice(0, 10);
}

function getWriteKeyFromRequest(req) {
  const byHeader = req.get("x-hub-key") || req.get("X-HUB-KEY");
  if (byHeader) return String(byHeader).trim();
  const authHeader = req.get("authorization") || "";
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearerMatch?.[1]) return bearerMatch[1].trim();
  return "";
}

function requireHubKey(req, res, next) {
  if (!HUB_WRITE_KEYS.length) {
    return res.status(503).json({ message: "Hub auth not configured: set HUB_WRITE_KEYS" });
  }
  const providedKey = getWriteKeyFromRequest(req);
  if (!HUB_WRITE_KEYS.includes(providedKey)) {
    return res.status(401).json({ message: "Unauthorized: invalid write key" });
  }
  next();
}

function buildTaskFromPayload(payload, defaults = {}) {
  const base = typeof payload === "string" ? { title: payload } : payload || {};
  const rawTitle = base.title || base.task || base.text || "";
  const title = String(rawTitle).trim();
  if (!title) return null;

  return {
    id: crypto.randomUUID(),
    title,
    dueDate: normalizeDueDate(base.dueDate || defaults.dueDate),
    completed: false,
    source: String(base.source || defaults.source || "llm_inbox"),
    priority: String(base.priority || defaults.priority || "medium"),
    owner: base.owner ? String(base.owner) : undefined,
    tags: Array.isArray(base.tags) ? base.tags.map((tag) => String(tag)) : undefined,
    createdAt: new Date().toISOString(),
  };
}

function inferChannels(name = "", description = "", params = {}) {
  const text = `${name} ${description} ${Object.keys(params || {}).join(" ")}`.toLowerCase();
  const channels = [];
  if (text.includes("email") || text.includes("resend") || text.includes("sendgrid")) {
    channels.push("email");
  }
  if (text.includes("sms") || text.includes("twilio") || text.includes("text")) {
    channels.push("sms");
  }
  if (text.includes("portal") || text.includes("client")) {
    channels.push("portal");
  }
  if (!channels.length) channels.push("operations");
  return channels;
}

async function readJsonFileSafe(filePath) {
  try {
    if (!existsSync(filePath)) return null;
    const raw = await readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function toLower(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeMarketingPost(post = {}) {
  return {
    ...post,
    scheduledAt: post.scheduledAt || post.scheduledFor || null,
    createdAt: post.createdAt || null,
  };
}

async function readMarketingHubState() {
  const [calendarData, signalsData, blogData] = await Promise.all([
    readJsonFileSafe(MARKETING_CALENDAR_FILE),
    readJsonFileSafe(MARKETING_SIGNALS_FILE),
    readJsonFileSafe(MARKETING_BLOG_POSTS_FILE),
  ]);

  return {
    posts: Array.isArray(calendarData?.posts) ? calendarData.posts.map(normalizeMarketingPost) : [],
    signals: Array.isArray(signalsData?.signals) ? signalsData.signals : [],
    lastSignalScanAt: signalsData?.lastScanAt || null,
    blogPosts: Array.isArray(blogData?.posts) ? blogData.posts : [],
  };
}

function summarizeMarketingPosts(posts = [], blogPosts = []) {
  const queueCounts = {
    draft: 0,
    pending: 0,
    approved: 0,
    approvedPendingPublish: 0,
    published: 0,
    rejected: 0,
  };
  const platformCounts = {};
  let latestContentAt = null;

  for (const post of posts) {
    const status = toLower(post.status);
    if (status === "draft") queueCounts.draft += 1;
    else if (status === "pending") queueCounts.pending += 1;
    else if (status === "approved") queueCounts.approved += 1;
    else if (status === "approved-pending-publish") queueCounts.approvedPendingPublish += 1;
    else if (status === "published") queueCounts.published += 1;
    else if (status === "rejected") queueCounts.rejected += 1;

    const platform = post.platform || "unknown";
    platformCounts[platform] = (platformCounts[platform] || 0) + 1;

    const candidateDate = post.scheduledAt || post.publishedAt || post.createdAt;
    if (candidateDate && (!latestContentAt || new Date(candidateDate).getTime() > new Date(latestContentAt).getTime())) {
      latestContentAt = candidateDate;
    }
  }

  return {
    queueCounts,
    platformCounts,
    pendingPosts: queueCounts.draft + queueCounts.pending,
    readyToPublish: queueCounts.approved + queueCounts.approvedPendingPublish,
    publishedPosts: queueCounts.published + blogPosts.length,
    latestContentAt,
    blogLibraryCount: blogPosts.length,
  };
}

function normalizeInterventionItem(item = {}, lane) {
  const priority = ["urgent", "high", "normal"].includes(toLower(item.priority)) ? toLower(item.priority) : "normal";
  const title = String(item.title || "Untitled intervention");
  const reason = String(item.reason || "No reason provided");
  const nextAction = String(item.nextAction || "No action needed");
  return {
    id: String(item.id || `${lane}-intervention-${crypto.randomUUID()}`),
    lane,
    queue: lane,
    priority,
    title,
    reason,
    nextAction,
    atRisk: priority === "urgent" || priority === "high",
    metadata: item.metadata && typeof item.metadata === "object" ? item.metadata : {},
  };
}

function buildUnifiedInterventionQueue({ lane, items = [], requiredAction, signal, severity, sourceStatus }) {
  const normalizedLane = toLower(lane) === "sales" ? "sales" : "marketing";
  const normalizedItems = Array.isArray(items)
    ? items.map((item) => normalizeInterventionItem(item, normalizedLane))
    : [];
  const urgentCount = normalizedItems.filter((item) => item.priority === "urgent").length;
  const highCount = normalizedItems.filter((item) => item.priority === "high").length;
  const atRiskCount = urgentCount + highCount;
  const totalExceptions = normalizedItems.filter((item) => !item.id.endsWith("-no-exceptions")).length;
  const fallbackNextAction = String(requiredAction || "No action needed");
  const nextAction = String((normalizedItems.find((item) => item.priority === "urgent") || normalizedItems[0])?.nextAction || fallbackNextAction);

  return {
    schemaVersion: "2026-04-29",
    lane: normalizedLane,
    queue: normalizedLane,
    generatedAt: new Date().toISOString(),
    health: atRiskCount > 0 ? "at-risk" : "healthy",
    sourceStatus: String(sourceStatus || "unknown"),
    summary: {
      signal: String(signal || ""),
      severity: String(severity || "info"),
      requiredAction: fallbackNextAction,
      nextAction,
      totalItems: normalizedItems.length,
      totalExceptions,
      urgentCount,
      highCount,
      atRiskCount,
    },
    counts: {
      totalItems: normalizedItems.length,
      totalExceptions,
      urgentCount,
      highCount,
      atRiskCount,
    },
    nextAction,
    requiredAction: fallbackNextAction,
    items: normalizedItems,
    // Backward-compatible fields expected by existing clients.
    urgentCount,
    highCount,
    totalExceptions,
  };
}

function buildMarketingInterventionQueue({
  marketingFeed,
  marketingSummary,
  signalCount,
  requiredAction,
  signal,
  severity,
  sourceStatus,
}) {
  const items = [];
  const readyToPublish = marketingSummary.readyToPublish || 0;
  const pendingPosts = marketingSummary.pendingPosts || 0;
  const recentErrors = marketingFeed.errorRuns || 0;

  if (recentErrors > 0) {
    items.push({
      id: "marketing-workflow-errors",
      queue: "marketing",
      priority: "urgent",
      title: `${recentErrors} workflow error${recentErrors > 1 ? "s" : ""}`,
      reason: "Recent n8n marketing runs failed",
      nextAction: "Review failed workflows in n8n and resolve errors",
    });
  }

  if (readyToPublish > 0) {
    items.push({
      id: "marketing-ready-to-publish",
      queue: "marketing",
      priority: "high",
      title: `${readyToPublish} approved item${readyToPublish > 1 ? "s" : ""} ready to publish`,
      reason: "Content is approved but not yet live",
      nextAction: "Open Marketing OS and publish approved items",
    });
  }

  if (pendingPosts > 0) {
    items.push({
      id: "marketing-pending-approval",
      queue: "marketing",
      priority: "high",
      title: `${pendingPosts} draft${pendingPosts > 1 ? "s" : ""} waiting for approval`,
      reason: "Queue has pending marketing drafts",
      nextAction: "Review and approve content in the marketing queue",
    });
  }

  if ((signalCount || 0) > 0) {
    items.push({
      id: "marketing-signal-review",
      queue: "marketing",
      priority: "normal",
      title: `${signalCount} active signal${signalCount > 1 ? "s" : ""}`,
      reason: "Signals are available for content and outreach planning",
      nextAction: "Review fresh signals and route to content production",
    });
  }

  if (!items.length) {
    items.push({
      id: "marketing-no-exceptions",
      queue: "marketing",
      priority: "normal",
      title: "No urgent marketing exceptions",
      reason: "Current queue state is healthy",
      nextAction: requiredAction || "No action needed",
    });
  }

  return buildUnifiedInterventionQueue({
    lane: "marketing",
    items,
    requiredAction,
    signal,
    severity,
    sourceStatus,
  });
}

function deriveSalesStage(lead = {}) {
  const status = toLower(lead.status);
  const replyStatus = toLower(lead.replyStatus || lead.reply_status);
  const proposalStatus = toLower(lead.proposalStatus || lead.proposal_status);
  const handoffStatus = toLower(lead.handoffStatus || lead.handoff_status);
  const hasScore =
    lead.score != null ||
    lead.scoreBase != null ||
    lead.scoreAi != null ||
    lead.scoreTotal != null ||
    lead.qualificationScore != null;

  if (lead.clientId || lead.client_id || handoffStatus) return "Onboarding";
  if (status === "closed-won" || ["signed", "paid", "converted"].includes(proposalStatus)) return "Signed/Paid";
  if (lead.proposalId || lead.proposal_id || lead.proposalSlug || lead.proposal_slug || proposalStatus) return "Proposal Sent";
  if (lead.meetingBooked || lead.meeting_booked || lead.meetingBookedAt || lead.meeting_booked_at || status === "booked") {
    return "Booked";
  }
  if (
    replyStatus ||
    ["replied", "objection", "wrong person", "wrong-person", "referral", "not interested", "unsubscribed", "bounce", "bounced", "out of office", "ooo", "hostile"].includes(status)
  ) {
    return "Replied";
  }
  if (status === "sent" || status === "contacted") return "Sent";
  if (status === "approved-pending-send" || status === "approved") return "Approved";
  if (status === "new" || status === "prospected") return "Prospected";
  if (status === "enriched") return "Enriched";
  if (status === "scored" || status === "qualified" || hasScore) return "Scored";
  return "Drafted";
}

function normalizeSalesLead(lead = {}) {
  const rawName = String(lead.name || "").trim();
  const cleanedName =
    /^(business owner|owner|homeowner|contact|unknown)$/i.test(rawName) ? "" : rawName;
  const rawContactName = String(lead.contactName || "").trim();
  const contactName =
    /^(business owner|owner|homeowner|contact)$/i.test(rawContactName) ? "" : rawContactName;
  const rawBusinessName = String(lead.businessName || "").trim();
  const businessName =
    /^(unknown|n\/a|na|none)$/i.test(rawBusinessName) ? "" : rawBusinessName;
  const city = String(lead.city || "").trim();
  const email = lead.email || lead.contactEmail || null;
  const emailName =
    typeof email === "string" && email.includes("@")
      ? email.split("@")[0].replace(/[._-]+/g, " ").trim()
      : "";

  const score = lead.score ?? lead.score_total ?? lead.scoreTotal ?? lead.qualificationScore ?? null;
  const scoreBase = lead.score_base ?? lead.scoreBase ?? null;
  const scoreAi = lead.score_ai ?? lead.scoreAi ?? null;
  const scoreTotal = lead.score_total ?? lead.scoreTotal ?? score;
  const stage = deriveSalesStage({
    ...lead,
    score,
    scoreBase,
    scoreAi,
    scoreTotal,
  });

  return {
    id: lead.id,
    name:
      cleanedName ||
      [contactName, businessName].filter(Boolean).join(" @ ") ||
      businessName ||
      emailName ||
      city ||
      "Unknown",
    email,
    status: lead.status || "unknown",
    stage,
    source: lead.source || null,
    qualificationScore: lead.qualificationScore ?? null,
    score,
    scoreBase,
    scoreAi,
    scoreTotal,
    scoreConfidence: lead.score_confidence ?? lead.scoreConfidence ?? null,
    replyStatus: lead.replyStatus || lead.reply_status || null,
    meetingBooked: Boolean(lead.meetingBooked || lead.meeting_booked || lead.meetingBookedAt || lead.meeting_booked_at),
    meetingBookedAt: lead.meetingBookedAt || lead.meeting_booked_at || null,
    bookingUrl: lead.bookingUrl || lead.booking_url || null,
    proposalId: lead.proposalId || lead.proposal_id || null,
    proposalSlug: lead.proposalSlug || lead.proposal_slug || null,
    proposalStatus: lead.proposalStatus || lead.proposal_status || null,
    handoffStatus: lead.handoffStatus || lead.handoff_status || null,
    clientId: lead.clientId || lead.client_id || null,
    createdAt: lead.createdAt || lead.created_at || null,
    updatedAt: lead.updatedAt || lead.updated_at || null,
    blockedReasons: Array.isArray(lead.blocked_reasons)
      ? lead.blocked_reasons
      : Array.isArray(lead.blockedReasons)
        ? lead.blockedReasons
        : [],
  };
}

function countBy(items, getKey) {
  const counts = {};
  for (const item of items) {
    const key = getKey(item);
    if (!key) continue;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

function buildSalesInterventionQueue({ leads, requiredAction, salesAgentTelemetry }) {
  const items = [];
  const blockedLeads = leads.filter((lead) => (lead.blockedReasons || []).length > 0).slice(0, 3);
  const repliedLeads = leads.filter((lead) => lead.stage === "Replied").slice(0, 3);
  const proposalLeads = leads.filter((lead) => lead.stage === "Proposal Sent").slice(0, 3);
  const approvedLeads = leads.filter((lead) => toLower(lead.status) === "approved-pending-send" || lead.stage === "Approved").slice(0, 3);

  if (salesAgentTelemetry && salesAgentTelemetry.ok === false) {
    items.push({
      id: "sales-agent-needs-attention",
      queue: "sales",
      priority: "urgent",
      title: "Sales agent needs attention",
      reason: salesAgentTelemetry.signal || "Sales agent reported an issue",
      nextAction: "Open Agent Control and run Sales after fixing the reported error",
    });
  }

  if (blockedLeads.length > 0) {
    items.push({
      id: "sales-blocked-leads",
      queue: "sales",
      priority: "urgent",
      title: `${blockedLeads.length} blocked lead${blockedLeads.length > 1 ? "s" : ""}`,
      reason: blockedLeads.map((lead) => lead.name).join(", "),
      nextAction: "Clear blockers on flagged leads so outreach can continue",
    });
  }

  if (repliedLeads.length > 0) {
    items.push({
      id: "sales-replied-follow-up",
      queue: "sales",
      priority: "high",
      title: `${repliedLeads.length} replied lead${repliedLeads.length > 1 ? "s" : ""} waiting`,
      reason: repliedLeads.map((lead) => lead.name).join(", "),
      nextAction: "Approve and send the next response for replied leads",
    });
  }

  if (proposalLeads.length > 0) {
    items.push({
      id: "sales-proposal-follow-up",
      queue: "sales",
      priority: "high",
      title: `${proposalLeads.length} proposal-stage lead${proposalLeads.length > 1 ? "s" : ""}`,
      reason: proposalLeads.map((lead) => lead.name).join(", "),
      nextAction: "Follow up on open proposals and push toward signature",
    });
  }

  if (approvedLeads.length > 0) {
    items.push({
      id: "sales-approved-pending-send",
      queue: "sales",
      priority: "high",
      title: `${approvedLeads.length} approved draft${approvedLeads.length > 1 ? "s" : ""} not sent`,
      reason: approvedLeads.map((lead) => lead.name).join(", "),
      nextAction: "Send approved outreach drafts",
    });
  }

  if (!items.length) {
    items.push({
      id: "sales-no-exceptions",
      queue: "sales",
      priority: "normal",
      title: "No urgent sales exceptions",
      reason: "Current pipeline state is healthy",
      nextAction: requiredAction || "No action needed",
    });
  }

  return buildUnifiedInterventionQueue({
    lane: "sales",
    items,
    requiredAction,
    signal: salesAgentTelemetry?.signal || "",
    severity: salesAgentTelemetry?.severity || "info",
    sourceStatus: salesAgentTelemetry?.ok === false ? "warning" : "connected",
  });
}

async function getAgentTelemetry(agentId) {
  const agent = AGENT_RUNNERS.find((item) => item.id === agentId);
  if (!agent) {
    return {
      id: agentId,
      name: agentId,
      ok: false,
      severity: "warning",
      signal: "Agent not registered",
      updatedAt: null,
      summary: null,
    };
  }

  const status = await readAgentStatus(agent);
  if (!status) {
    return {
      id: agent.id,
      name: agent.name,
      ok: true,
      severity: "info",
      signal: "No status yet",
      updatedAt: null,
      summary: null,
    };
  }

  return {
    id: agent.id,
    name: agent.name,
    ok: status.ok !== false,
    severity: status.severity || "info",
    signal: status.signal || "No status yet",
    updatedAt: status.updatedAt || null,
    summary: status.summary || null,
  };
}

async function getAgentStatuses() {
  const STALE_AFTER_MS = 48 * 60 * 60 * 1000;
  const statuses = await Promise.all(
    AGENT_RUNNERS.map(async (agent) => {
      const status = await readAgentStatus(agent);
      const updatedAt = status?.updatedAt || null;
      const ageMs = updatedAt ? Date.now() - new Date(updatedAt).getTime() : null;
      const stale = ageMs != null && ageMs > STALE_AFTER_MS;
      const ageDays = ageMs != null ? Math.floor(ageMs / 86_400_000) : null;
      return {
        id: agent.id,
        name: agent.name,
        hasStatus: !!status,
        ok: status?.ok !== false,
        // A signal older than 48h is not a current signal — say so instead of
        // presenting it as live (the May-18 "receptionist live" problem).
        severity: stale ? "warn" : status?.severity || "info",
        signal: stale
          ? `STALE — last real update ${ageDays}d ago (${String(updatedAt).slice(0, 10)})`
          : status?.signal || "No status yet",
        stale,
        updatedAt,
        status,
      };
    })
  );

  const failing = statuses.filter((s) => !s.ok);
  const warnings = statuses.filter((s) => s.ok && s.severity === "warn");

  return {
    statuses,
    summary: {
      total: statuses.length,
      failing: failing.map((s) => s.id),
      warnings: warnings.map((s) => s.id),
    },
  };
}

async function runAgentScript(agent) {
  const startedAt = Date.now();

  return new Promise((resolve) => {
    const child = spawn(process.execPath, [agent.scriptPath], {
      cwd: REPO_ROOT,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
    }, AGENT_RUN_TIMEOUT_MS);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", async (code) => {
      clearTimeout(timeout);
      const status = await readAgentStatus(agent);
      resolve({
        id: agent.id,
        name: agent.name,
        exitCode: code ?? 1,
        timedOut,
        durationMs: Date.now() - startedAt,
        ok: !timedOut && code === 0 && status?.ok !== false,
        severity: status?.severity || (code === 0 ? "ok" : "error"),
        signal: status?.signal || (timedOut ? "Timed out" : code === 0 ? "Completed" : "Failed"),
        stdout: stdout.trim(),
        stderr: stderr.trim(),
      });
    });
  });
}

function getRunSet(requested) {
  const normalized = String(requested || "all").toLowerCase();
  const runSet =
    normalized === "all"
      ? AGENT_RUNNERS
      : AGENT_RUNNERS.filter((agent) => agent.id === normalized);
  return { normalized, runSet };
}

async function executeAgentRun(requested, source = "manual") {
  const { normalized, runSet } = getRunSet(requested);
  if (!runSet.length) {
    return { statusCode: 400, payload: { ok: false, message: "Unknown agentId" } };
  }

  if (activeAgentRun) {
    return {
      statusCode: 409,
      payload: {
        ok: false,
        message: "An agent run is already in progress",
        running: activeAgentRun,
      },
    };
  }

  activeAgentRun = {
    agentId: normalized,
    source,
    startedAt: new Date().toISOString(),
  };

  try {
    const results = [];
    for (const agent of runSet) {
      // Keep runs deterministic and avoid cross-agent collisions.
      results.push(await runAgentScript(agent));
    }

    const failed = results.filter((r) => !r.ok);
    const payload = {
      ok: failed.length === 0,
      message:
        normalized === "all"
          ? failed.length
            ? `Completed with ${failed.length} failing agent run(s)`
            : "All Business OS agents completed successfully"
          : failed.length
            ? `${runSet[0].name} completed with issues`
            : `${runSet[0].name} completed successfully`,
      results: results.map((r) => ({
        id: r.id,
        name: r.name,
        ok: r.ok,
        exitCode: r.exitCode,
        timedOut: r.timedOut,
        durationMs: r.durationMs,
        severity: r.severity,
        signal: r.signal,
      })),
    };

    return { statusCode: payload.ok ? 200 : 207, payload };
  } finally {
    activeAgentRun = null;
  }
}

function getAutoRunMinutes(agentId) {
  const key = `AGENT_AUTORUN_${agentId.toUpperCase()}_MINUTES`;
  const specific = Number(process.env[key]);
  return Math.max(5, Number.isFinite(specific) && specific > 0 ? specific : AGENT_AUTORUN_DEFAULT_MINUTES);
}

function getSchedulerStatus() {
  const schedules = Array.from(agentSchedulerState.values()).map((entry) => ({
    id: entry.id,
    intervalMinutes: entry.intervalMinutes,
    nextRunAt: entry.nextRunAt,
    lastRunAt: entry.lastRunAt,
    lastResult: entry.lastResult,
  }));

  return {
    enabled: AGENT_AUTORUN_ENABLED,
    targets: schedules,
  };
}

async function runScheduledAgent(agentId) {
  const state = agentSchedulerState.get(agentId);
  if (!state) return;

  const intervalMs = state.intervalMinutes * 60 * 1000;

  try {
    const result = await executeAgentRun(agentId, "scheduler");
    const completedAt = Date.now();
    state.lastRunAt = new Date(completedAt).toISOString();
    state.nextRunAt = new Date(completedAt + intervalMs).toISOString();

    if (result.statusCode === 409) {
      state.lastResult = "skipped_busy";
      agentSchedulerState.set(agentId, state);
      console.log(`[agent-scheduler] ${agentId} skipped (another run in progress)`);
      return;
    }

    state.lastResult = result.payload.ok ? "ok" : "error";
    agentSchedulerState.set(agentId, state);
    console.log(`[agent-scheduler] ${agentId} run finished (${state.lastResult})`);
  } catch (err) {
    const completedAt = Date.now();
    state.lastRunAt = new Date(completedAt).toISOString();
    state.nextRunAt = new Date(completedAt + intervalMs).toISOString();
    state.lastResult = "error";
    agentSchedulerState.set(agentId, state);
    throw err;
  }
}

function startAgentScheduler() {
  if (!AGENT_AUTORUN_ENABLED) {
    console.log("[agent-scheduler] disabled");
    return;
  }

  const targets = AGENT_AUTORUN_TARGETS
    .filter((id, idx, arr) => arr.indexOf(id) === idx)
    .map((id) => AGENT_RUNNERS.find((agent) => agent.id === id))
    .filter(Boolean);

  if (!targets.length) {
    console.log("[agent-scheduler] enabled but no valid targets");
    return;
  }

  for (const agent of targets) {
    const intervalMinutes = getAutoRunMinutes(agent.id);
    const intervalMs = intervalMinutes * 60 * 1000;
    const nextRunAt = new Date(Date.now() + intervalMs).toISOString();

    agentSchedulerState.set(agent.id, {
      id: agent.id,
      intervalMinutes,
      nextRunAt,
      lastRunAt: null,
      lastResult: "not_run",
    });

    const timer = setInterval(() => {
      runScheduledAgent(agent.id).catch((err) => {
        console.error(`[agent-scheduler] ${agent.id} run error:`, err.message);
      });
    }, intervalMs);

    if (typeof timer.unref === "function") {
      timer.unref();
    }
    agentSchedulerTimers.push(timer);
    console.log(`[agent-scheduler] ${agent.id} every ${intervalMinutes}m`);

    if (AGENT_AUTORUN_RUN_ON_START) {
      // Stagger startup runs to avoid immediate collisions.
      const delayMs = Math.min(30_000, Math.max(1_000, intervalMinutes * 500));
      setTimeout(() => {
        runScheduledAgent(agent.id).catch((err) => {
          console.error(`[agent-scheduler] ${agent.id} startup run error:`, err.message);
        });
      }, delayMs);
    }
  }
}

async function fetchMcpAutomations() {
  const apiKey = MCP_API_KEYS[0];
  if (!apiKey) return { items: [], error: "MCP API key missing" };

  try {
    const r = await fetch(`${MCP_SERVER_URL.replace(/\/$/, "")}/automations`, {
      headers: { "X-API-Key": apiKey },
    });
    const data = await r.json();
    if (!r.ok) {
      return { items: [], error: data?.message || `MCP error ${r.status}` };
    }
    const list = Array.isArray(data?.automations) ? data.automations : [];
    return {
      items: list.map((a) => ({
        ...a,
        id: `mcp:${a.name}`,
        kind: "mcp_automation",
        source: "mcp",
        channels: inferChannels(a.name, a.description, a.params),
      })),
      error: null,
    };
  } catch (e) {
    return { items: [], error: e.message || "Could not reach MCP server" };
  }
}

async function fetchN8nWorkflows() {
  if (!N8N_URL || !N8N_API_KEY) {
    return { items: [], error: "n8n URL or API key missing" };
  }
  try {
    const r = await fetch(`${N8N_URL}/api/v1/workflows?limit=250`, {
      headers: { "X-N8N-API-KEY": N8N_API_KEY },
    });
    const data = await r.json();
    if (!r.ok) {
      return { items: [], error: data?.message || `n8n error ${r.status}` };
    }
    const list = Array.isArray(data?.data) ? data.data : [];
    return {
      items: list.map((wf) => ({
        id: `n8n:${wf.id}`,
        workflowId: wf.id,
        name: wf.name,
        description: wf.active
          ? "Active in n8n"
          : "Inactive in n8n",
        source: "n8n",
        kind: "n8n_workflow",
        active: !!wf.active,
        channels: inferChannels(wf.name, ""),
        editorUrl: `${N8N_URL}/workflow/${wf.id}`,
      })),
      error: null,
    };
  } catch (e) {
    return { items: [], error: e.message || "Could not reach n8n" };
  }
}

async function fetchN8nExecutions(limit = 120) {
  if (!N8N_URL || !N8N_API_KEY) {
    return { items: [], error: "n8n URL or API key missing" };
  }
  try {
    const cappedLimit = Math.max(5, Math.min(Number(limit) || 120, 250));
    const r = await fetch(`${N8N_URL}/api/v1/executions?limit=${cappedLimit}`, {
      headers: { "X-N8N-API-KEY": N8N_API_KEY },
    });
    const data = await r.json();
    if (!r.ok) {
      return { items: [], error: data?.message || `n8n error ${r.status}` };
    }
    return { items: Array.isArray(data?.data) ? data.data : [], error: null };
  } catch (e) {
    return { items: [], error: e.message || "Could not reach n8n" };
  }
}

function summarizePlanText(text) {
  const lines = String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const executiveIndex = lines.findIndex((line) => /executive summary/i.test(line));
  const sectionIndex = lines.findIndex((line) => /^\d+\.\s+/.test(line));

  let summaryLines = [];
  if (executiveIndex >= 0) {
    const end = sectionIndex > executiveIndex ? sectionIndex : Math.min(lines.length, executiveIndex + 14);
    summaryLines = lines.slice(executiveIndex + 1, end).filter((line) => !/^page\s+\d+/i.test(line)).slice(0, 8);
  }
  if (!summaryLines.length) {
    summaryLines = lines.slice(0, 8);
  }

  const sections = lines
    .filter((line) => /^\d+\.\s+/.test(line) || /Executive Summary/i.test(line))
    .slice(0, 18);

  return {
    summary: summaryLines.join(" "),
    sections,
    lineCount: lines.length,
  };
}

async function readPlanDocument({ id, title, textPath, pdfPath }) {
  if (!existsSync(textPath)) {
    return {
      id,
      title,
      sourcePdf: path.relative(ROOT_DIR, pdfPath),
      sourceText: path.relative(ROOT_DIR, textPath),
      updatedAt: null,
      summary: "Plan text file not found.",
      sections: [],
      lineCount: 0,
      text: "",
    };
  }

  const [text, textStat] = await Promise.all([readFile(textPath, "utf-8"), stat(textPath)]);
  const parsed = summarizePlanText(text);
  return {
    id,
    title,
    sourcePdf: path.relative(ROOT_DIR, pdfPath),
    sourceText: path.relative(ROOT_DIR, textPath),
    updatedAt: textStat.mtime.toISOString(),
    summary: parsed.summary,
    sections: parsed.sections,
    lineCount: parsed.lineCount,
    text,
  };
}

function buildDefaultMarketingTodoAgents() {
  return [
    {
      id: "mkt_linkedin_positioning",
      name: "LinkedIn Positioning Agent",
      task: "Rebuild Jennifer's LinkedIn profile headline and About section around the Growth Operating System category.",
      priority: "high",
      phase: "Month 1 Weeks 1-2",
      cadence: "one-time",
    },
    {
      id: "mkt_content_engine",
      name: "Content Engine Agent",
      task: "Run the 4-post weekly LinkedIn cadence across pain, system, proof, and market content pillars.",
      priority: "high",
      phase: "Weekly",
      cadence: "weekly",
    },
    {
      id: "mkt_system_audit_funnel",
      name: "System Audit Funnel Agent",
      task: "Keep the Free System Audit landing page, lead form routing, and booking flow live and tested.",
      priority: "high",
      phase: "Always On",
      cadence: "daily",
    },
    {
      id: "mkt_permit_signal_outreach",
      name: "Permit Signal Outreach Agent",
      task: "Run permit-signal detection and send personalized outreach to flagged builders within 48 hours.",
      priority: "high",
      phase: "Weekly",
      cadence: "weekly",
    },
    {
      id: "mkt_referral_partner_activation",
      name: "Referral Partner Agent",
      task: "Activate architects, designers, realtors, and permit contacts with warm introductions and follow-up.",
      priority: "medium",
      phase: "Month 1-2",
      cadence: "weekly",
    },
    {
      id: "mkt_builders_brief_newsletter",
      name: "Builder's Brief Agent",
      task: "Publish and send the Builder's Brief newsletter every two weeks with one insight and one action.",
      priority: "medium",
      phase: "Bi-weekly",
      cadence: "bi-weekly",
    },
    {
      id: "mkt_local_authority",
      name: "OC Authority Agent",
      task: "Execute one local authority move weekly: NAHB/HBA events, roundtable planning, or OC market thought leadership.",
      priority: "medium",
      phase: "Monthly",
      cadence: "weekly",
    },
    {
      id: "mkt_kpi_review",
      name: "Marketing KPI Agent",
      task: "Review weekly KPIs: followers, inbound leads, booked system audits, and referral introductions.",
      priority: "high",
      phase: "Weekly",
      cadence: "weekly",
    },
  ];
}

function extrapolateMarketingTodoAgents(marketingText) {
  const text = String(marketingText || "");
  const has = (pattern) => pattern.test(text);
  const byId = new Map();
  for (const item of buildDefaultMarketingTodoAgents()) {
    byId.set(item.id, item);
  }

  if (!has(/LinkedIn profile rebuild/i)) byId.delete("mkt_linkedin_positioning");
  if (!has(/4 posts\/week|4 posts\/week from Jennifer|4 posts\/week/i)) byId.delete("mkt_content_engine");
  if (!has(/Free System Audit/i)) byId.delete("mkt_system_audit_funnel");
  if (!has(/permit signal|Apify monitors OC permit/i)) byId.delete("mkt_permit_signal_outreach");
  if (!has(/Referral Partner Channel/i)) byId.delete("mkt_referral_partner_activation");
  if (!has(/Builder's Brief|bi-weekly newsletter/i)) byId.delete("mkt_builders_brief_newsletter");
  if (!has(/OC Local Authority Strategy|NAHB|HBA/i)) byId.delete("mkt_local_authority");
  if (!has(/Marketing KPIs/i)) byId.delete("mkt_kpi_review");

  const result = Array.from(byId.values());
  return result.length ? result : buildDefaultMarketingTodoAgents();
}

async function loadMarketingTodoAgents() {
  try {
    if (!existsSync(MARKETING_PLAN_TEXT_PATH)) {
      marketingTodoAgents = buildDefaultMarketingTodoAgents();
      return;
    }
    const text = await readFile(MARKETING_PLAN_TEXT_PATH, "utf-8");
    marketingTodoAgents = extrapolateMarketingTodoAgents(text);
  } catch (e) {
    console.warn("Could not load marketing todo agents:", e.message);
    marketingTodoAgents = buildDefaultMarketingTodoAgents();
  }
}

function dueDateForMarketingAgent(index) {
  const today = new Date();
  const date = new Date(today);
  date.setDate(today.getDate() + Math.min(index, 6));
  return date.toISOString().slice(0, 10);
}

async function seedMarketingTodoTasks() {
  if (!marketingTodoAgents.length) return;
  const existingSeedKeys = new Set(
    tasks.filter((task) => task.source === "marketing_todo_agent" && task.seedKey).map((task) => task.seedKey)
  );

  let changed = false;
  for (let index = 0; index < marketingTodoAgents.length; index += 1) {
    const agent = marketingTodoAgents[index];
    if (existingSeedKeys.has(agent.id)) continue;

    tasks.push({
      id: crypto.randomUUID(),
      title: `${agent.name}: ${agent.task}`,
      dueDate: dueDateForMarketingAgent(index),
      completed: false,
      source: "marketing_todo_agent",
      seedKey: agent.id,
      priority: agent.priority,
      cadence: agent.cadence,
      phase: agent.phase,
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  if (changed) {
    await saveTasks();
  }
}

function buildExecutionFeed(executions, workflowNameById, matcher, maxItems = 12) {
  const matched = executions
    .map((exec) => {
      const workflowName = workflowNameById.get(String(exec.workflowId)) || `Workflow ${exec.workflowId || ""}`;
      return {
        executionId: String(exec.id || ""),
        workflowId: String(exec.workflowId || ""),
        workflowName,
        status: String(exec.status || "unknown"),
        mode: String(exec.mode || "unknown"),
        startedAt: exec.startedAt || null,
        stoppedAt: exec.stoppedAt || null,
      };
    })
    .filter((item) => matcher(item.workflowName))
    .sort((a, b) => new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime());

  return {
    totalRuns: matched.length,
    successRuns: matched.filter((x) => x.status === "success").length,
    errorRuns: matched.filter((x) => x.status !== "success").length,
    lastRunAt: matched[0]?.startedAt || null,
    recent: matched.slice(0, maxItems),
  };
}

async function getRecentResearchFiles(limit = 10) {
  if (!existsSync(RESEARCH_DIR)) return [];
  const entries = await readdir(RESEARCH_DIR, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && /\.(md|txt|json)$/i.test(entry.name))
    .map((entry) => entry.name);

  const detailed = await Promise.all(
    files.map(async (name) => {
      const filePath = path.join(RESEARCH_DIR, name);
      const fileStat = await stat(filePath);
      return {
        name,
        path: path.relative(ROOT_DIR, filePath),
        modifiedAt: fileStat.mtime.toISOString(),
        sizeBytes: fileStat.size,
      };
    })
  );

  return detailed
    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())
    .slice(0, limit);
}

async function getWebsiteAndMarketSnapshot() {
  const websiteUrl = process.env.BRANDEDFLOW_SITE_URL || "https://www.brandedandflow.com";
  const sitemapUrl = `${websiteUrl.replace(/\/$/, "")}/sitemap.xml`;
  const robotsUrl = `${websiteUrl.replace(/\/$/, "")}/robots.txt`;

  const [sitemapRes, robotsRes, researchFiles, marketingState, leadsData] = await Promise.all([
    fetch(sitemapUrl, { signal: AbortSignal.timeout(6000) }).catch(() => null),
    fetch(robotsUrl, { signal: AbortSignal.timeout(6000) }).catch(() => null),
    getRecentResearchFiles(30),
    readMarketingHubState().catch(() => ({ posts: [], signals: [], lastSignalScanAt: null, blogPosts: [] })),
    readJsonFileSafe(SALES_AGENT_LEADS_FILE).catch(() => null),
  ]);

  const competitiveKeywords = /(competitor|competition|benchmark|compare|landscape)/i;
  const marketKeywords = /(market|trend|demand|pricing|segment|icp)/i;

  const competitiveResearchCount = researchFiles.filter((file) => competitiveKeywords.test(file.name)).length;
  const marketResearchCount = researchFiles.filter((file) => marketKeywords.test(file.name)).length;

  const leads = Array.isArray(leadsData?.leads) ? leadsData.leads : [];
  const newLeads = leads.filter((lead) => {
    const createdAt = lead.createdAt || lead.created_at;
    if (!createdAt) return false;
    const ageMs = Date.now() - new Date(createdAt).getTime();
    return ageMs <= 24 * 60 * 60 * 1000;
  }).length;

  return {
    websiteAnalysis: {
      sitemapLive: Boolean(sitemapRes?.ok),
      robotsLive: Boolean(robotsRes?.ok),
      status: sitemapRes?.ok && robotsRes?.ok ? "healthy" : "attention",
    },
    competitiveAnalysis: {
      researchCount: competitiveResearchCount,
      latestResearchFiles: researchFiles
        .filter((file) => competitiveKeywords.test(file.name))
        .slice(0, 5)
        .map((file) => file.name),
    },
    marketAnalysis: {
      signalsCount: Array.isArray(marketingState?.signals) ? marketingState.signals.length : 0,
      newLeads24h: newLeads,
      marketResearchCount,
    },
    updatedAt: new Date().toISOString(),
  };
}

// --- Routes ---

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "brandedflow-hub-api" });
});

// All routes below require a valid write key; /health (above) stays open.
app.use(requireHubKey);

// --- Client Intake (research questionnaire) ---
const QUESTIONNAIRE_SCHEMA_PATH = path.join(
  REPO_ROOT,
  "client-delivery",
  "factory",
  "client-os",
  "workspaces",
  "onboarding zone",
  "schema",
  "questionnaire-schema.json"
);
const CLIENTS_DIR = path.join(REPO_ROOT, "clients");

function loadMcpModule(name) {
  const abs = path.join(
    REPO_ROOT,
    "client-delivery",
    "factory",
    "client-os",
    "workspaces",
    "onboarding zone",
    "tools",
    `${name}.js`
  );
  delete requireFromRepo.cache?.[requireFromRepo.resolve?.(abs)];
  return requireFromRepo(abs);
}

async function runMcpLocal(name, params) {
  const mod = loadMcpModule(name);
  return mod.execute(params, { PROJECT_ROOT: REPO_ROOT });
}

app.get("/intake/schema", async (_req, res) => {
  try {
    const raw = await readFile(QUESTIONNAIRE_SCHEMA_PATH, "utf-8");
    res.json(JSON.parse(raw));
  } catch (e) {
    res.status(500).json({ ok: false, message: `cannot load schema: ${e.message}` });
  }
});

app.get("/intake/clients", async (_req, res) => {
  try {
    if (!existsSync(CLIENTS_DIR)) return res.json({ clients: [] });
    const entries = await readdir(CLIENTS_DIR, { withFileTypes: true });
    const clients = [];
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      if (e.name.startsWith("_") || e.name.startsWith(".")) continue;
      const profilePath = path.join(CLIENTS_DIR, e.name, "client-profile.json");
      let business_name = null;
      let stage = null;
      if (existsSync(profilePath)) {
        try {
          const p = JSON.parse(await readFile(profilePath, "utf-8"));
          business_name = p.business_name || null;
          stage = p.onboarding?.stage || null;
        } catch (_) {}
      }
      clients.push({ client_id: e.name, business_name, stage });
    }
    res.json({ clients });
  } catch (e) {
    res.status(500).json({ ok: false, message: e.message });
  }
});

app.get("/intake/status/:client_id", async (req, res) => {
  try {
    const result = await runMcpLocal("validate-onboarding", { client_id: req.params.client_id });
    res.json(result);
  } catch (e) {
    res.status(400).json({ ok: false, message: e.message });
  }
});

app.post("/intake/submit", async (req, res) => {
  const { client_id, answers, submitted_by, dryRun } = req.body || {};
  if (!client_id || !answers || typeof answers !== "object") {
    return res.status(400).json({ ok: false, message: "client_id and answers are required" });
  }
  try {
    const result = await runMcpLocal("submit-client-questionnaire", {
      client_id,
      answers,
      submitted_by: submitted_by || null,
      dryRun: dryRun === true,
    });
    if (!result.ok) return res.status(400).json(result);
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: e.message });
  }
});

app.get("/tasks", async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const list = getTasksForDate(date);
  res.json(list);
});

// Read-only mirror of the source of truth (Mission Control today, Neon later).
// Reads through the tasks-source seam — domain shape only, never raw Airtable.
// The Hub displays this; it does NOT write status back through here.
app.get("/mission/tasks", async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  // All tasks, including Done — the Hub groups them into plain lanes (to-do /
  // waiting / done). The status enum comes from the seam: planned | waiting_on | done.
  const result = await fetchSourceTasks({ openOnly: false });
  if (!result.ok) {
    return res.json({ ok: false, error: result.error, tasks: [], lanes: { todo: 0, waiting: 0, done: 0 } });
  }
  const tasks = result.tasks.map((t) => ({
    ...t,
    overdue: !t.completed && !!t.dueDate && t.dueDate < today,
    dueToday: t.dueDate === today,
  }));
  const lanes = {
    todo: tasks.filter((t) => t.status === "planned").length,
    waiting: tasks.filter((t) => t.status === "waiting_on").length,
    done: tasks.filter((t) => t.status === "done").length,
  };
  res.json({ ok: true, tasks, lanes });
});

// Chief-of-staff engine — click a card, tell it what to do, it does the work it
// can and hands back a decision-ready result. Click-only (never loops), cheapest
// model by default. It does NOT send/charge/post — it produces the work product
// for Jen's one tap, and it states plainly what it still needs to finish.
const COS_MODEL = process.env.COS_MODEL || "claude-haiku-4-5";
const COS_SYSTEM = `You are Jennifer's chief of staff inside her command center. She hands you one item (a to-do or a message) plus an instruction, and you do the work you can right now.

Rules:
- Do the actual work: draft the reply, lay out the exact steps, give the recommendation. Not vague advice — the finished thing.
- NEVER invent facts. If you don't have a number (an exact amount owed, an account balance, a date), say "need to confirm: X" — do not guess it. Assume money is tight; precision matters.
- You cannot send, pay, post, or call. Produce the work product; Jen taps to release anything that goes out.
- Be plain and short. Lead with what to do. No filler, no jargon.
- End with a "Still need" line listing the specifics you couldn't determine, or "Still need: nothing — ready for your tap."`;

app.post("/mission/act", async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: "engine not configured (no ANTHROPIC_API_KEY)" });
  const { title = "", details = "", nextStep = "", instruction = "", kind = "task" } = req.body || {};
  if (!instruction.trim()) return res.status(400).json({ ok: false, error: "instruction is required" });

  const userMsg = [
    `Item (${kind}): ${title}`,
    details && `Details: ${details}`,
    nextStep && `Waiting on / next step: ${nextStep}`,
    ``,
    `Jen's instruction: ${instruction}`,
  ].filter(Boolean).join("\n");

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: COS_MODEL,
        max_tokens: 1024,
        system: COS_SYSTEM,
        messages: [{ role: "user", content: userMsg }],
      }),
    });
    const data = await r.json();
    // Return 200 with ok:false so the UI shows the real reason, not a gateway error.
    if (!r.ok) return res.json({ ok: false, error: data?.error?.message || `engine call failed (${r.status})` });
    const result = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    return res.json({ ok: true, result, model: COS_MODEL });
  } catch (e) {
    return res.json({ ok: false, error: e.message });
  }
});

// Two-way: checking a to-do on screen marks it done at the source.
app.patch("/mission/tasks/:id", async (req, res) => {
  const { status } = req.body || {};
  if (!["done", "planned", "waiting_on"].includes(status)) {
    return res.status(400).json({ ok: false, error: "status must be done | planned | waiting_on" });
  }
  const result = await setSourceTaskStatus(req.params.id, status);
  return res.status(result.ok ? 200 : 502).json(result);
});

// Read-only mirror of triaged comms (Mission Control "Comms" table today).
// Domain shape only; the Hub displays, it does not write triage state back.
app.get("/mission/comms", async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 40, 100);
  const result = await fetchSourceComms({ limit });
  if (!result.ok) {
    return res.json({ ok: false, error: result.error, items: [], counts: { needsJen: 0, actionNeeded: 0, total: 0 } });
  }
  const items = result.items;
  const counts = {
    needsJen: items.filter((c) => c.needsJen).length,
    actionNeeded: items.filter((c) => c.category === "Action Needed").length,
    total: items.length,
  };
  res.json({ ok: true, items, counts });
});

app.post("/tasks", async (req, res) => {
  const { title, dueDate } = req.body || {};
  if (!title || typeof title !== "string") {
    return res.status(400).json({ message: "title is required" });
  }
  const date = dueDate || new Date().toISOString().slice(0, 10);
  const task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    dueDate: date,
    completed: false,
    source: "manual",
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  await saveTasks();
  res.status(201).json(task);
});

async function handleInboxTasks(req, res) {
  const body = req.body || {};
  const defaults = {
    dueDate: body.dueDate,
    source: body.source || "llm_inbox",
    priority: body.priority || "medium",
  };

  const rawTasks = Array.isArray(body.tasks)
    ? body.tasks
    : body.title || body.task || body.text
      ? [body]
      : [];

  if (!rawTasks.length) {
    return res.status(400).json({
      message: "No tasks found. Send { title } for one task or { tasks: [...] } for many.",
    });
  }

  const created = rawTasks.map((item) => buildTaskFromPayload(item, defaults)).filter(Boolean);
  if (!created.length) {
    return res.status(400).json({ message: "No valid task titles found in payload." });
  }

  tasks.push(...created);
  await saveTasks();

  return res.status(201).json({
    ok: true,
    createdCount: created.length,
    tasks: created,
  });
}

app.post("/inbox/tasks", handleInboxTasks);

app.post("/inbox/task", async (req, res) => {
  return handleInboxTasks(req, res);
});

app.patch("/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { completed } = req.body || {};
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  if (typeof completed === "boolean") {
    task.completed = completed;
    task.updatedAt = new Date().toISOString();
    await saveTasks();
  }
  res.json(task);
});

// --- Dept status (live writes from Cowork/Claude sessions; allowed per hub/directives/hub-write.md) ---
app.post("/status/:dept", async (req, res) => {
  const dept = toLower(req.params.dept);
  const agent = AGENT_RUNNERS.find((a) => a.id === dept);
  if (!agent) {
    return res.status(404).json({ message: `Unknown dept: ${dept}`, known: AGENT_RUNNERS.map((a) => a.id) });
  }
  const status = req.body;
  if (!status || typeof status !== "object" || Array.isArray(status)) {
    return res.status(400).json({ message: "Body must be a JSON status object" });
  }
  statusOverrides[dept] = { status, receivedAt: new Date().toISOString() };
  await saveStatusOverrides();
  res.status(201).json({ ok: true, dept, receivedAt: statusOverrides[dept].receivedAt });
});

// --- Calendar week ---
// Two sources, in priority order:
//   1. A week payload POSTed by a Claude/Cowork session (write-key) — no Google setup needed.
//   2. The Google Calendar private ICS feed (CALENDAR_ICS_URL env), if set.
const CALENDAR_ICS_URL = process.env.CALENDAR_ICS_URL || "";
const CALENDAR_TZ = process.env.CALENDAR_TZ || "America/Los_Angeles";
const CALENDAR_WEEK_FILE = path.join(DATA_DIR, "calendar-week.json");
let calendarWeekStore = null;

async function loadCalendarWeek() {
  try {
    if (existsSync(CALENDAR_WEEK_FILE)) {
      calendarWeekStore = JSON.parse(await readFile(CALENDAR_WEEK_FILE, "utf-8"));
    }
  } catch (e) {
    console.warn("Could not load calendar week:", e.message);
    calendarWeekStore = null;
  }
}

async function saveCalendarWeek() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(CALENDAR_WEEK_FILE, JSON.stringify(calendarWeekStore, null, 2), "utf-8");
  } catch (e) {
    console.error("Could not save calendar week:", e.message);
  }
}

app.post("/calendar/week", async (req, res) => {
  const body = req.body;
  if (!body || !Array.isArray(body.events)) {
    return res.status(400).json({ message: "Body must include an events array" });
  }
  calendarWeekStore = { ...body, receivedAt: new Date().toISOString() };
  await saveCalendarWeek();
  res.status(201).json({ ok: true, events: body.events.length, receivedAt: calendarWeekStore.receivedAt });
});

// --- Comms brief ---
// Posted by Jen's Cowork comms agent at the end of each triage run
// (allowed per hub/directives/hub-write.md — display data only).
// /intelligence/communication prefers a fresh brief over the live pulls.
const COMMS_BRIEF_FILE = path.join(DATA_DIR, "comms-brief.json");
let commsBriefStore = null;

async function loadCommsBrief() {
  try {
    if (existsSync(COMMS_BRIEF_FILE)) {
      commsBriefStore = JSON.parse(await readFile(COMMS_BRIEF_FILE, "utf-8"));
    }
  } catch (e) {
    console.warn("Could not load comms brief:", e.message);
    commsBriefStore = null;
  }
}

async function saveCommsBrief() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(COMMS_BRIEF_FILE, JSON.stringify(commsBriefStore, null, 2), "utf-8");
  } catch (e) {
    console.error("Could not save comms brief:", e.message);
  }
}

app.post("/comms/brief", async (req, res) => {
  const body = req.body;
  if (!body || !Array.isArray(body.emails)) {
    return res.status(400).json({ message: "Body must include an emails array (may be empty — clears the brief)" });
  }
  commsBriefStore = { ...body, receivedAt: new Date().toISOString() };
  await saveCommsBrief();
  res.status(201).json({ ok: true, emails: body.emails.length, receivedAt: commsBriefStore.receivedAt });
});

function icsUnescape(value) {
  return String(value || "")
    .replace(/\\n/gi, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

function parseIcsDate(raw) {
  // Handles 20260612T170000Z, 20260612T100000 (with TZID), and 20260612 (all-day)
  const m = String(raw || "").match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return null;
  const [, y, mo, d, h = "0", mi = "0", s = "0", zulu] = m;
  if (zulu) return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s));
  // Treat TZID/floating times as calendar-local — correct for single-user feeds in one tz.
  return { y: +y, mo: +mo, d: +d, h: +h, mi: +mi, local: true };
}

function inTz(date, tz) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    y: +get("year"),
    mo: +get("month"),
    d: +get("day"),
    h: +get("hour") % 24,
    mi: +get("minute"),
    weekday: get("weekday"),
  };
}

app.get("/calendar/week", async (req, res) => {
  // Source 1: session-pushed week (fresh within 7 days wins)
  if (calendarWeekStore?.events && calendarWeekStore.receivedAt) {
    const ageMs = Date.now() - new Date(calendarWeekStore.receivedAt).getTime();
    if (ageMs < 7 * 24 * 60 * 60 * 1000) {
      const { receivedAt, ...week } = calendarWeekStore;
      return res.json({ configured: true, syncedAt: receivedAt, ...week });
    }
  }
  // Source 2: ICS feed
  if (!CALENDAR_ICS_URL) {
    return res.json({ configured: false, message: "No calendar synced yet — ask a Claude session to push this week (or set CALENDAR_ICS_URL in Render env)." });
  }
  try {
    const icsRes = await fetch(CALENDAR_ICS_URL);
    if (!icsRes.ok) throw new Error(`ICS fetch failed: ${icsRes.status}`);
    const ics = (await icsRes.text()).replace(/\r\n[ \t]/g, ""); // unfold continuation lines

    // Compute this week's Mon–Fri in calendar tz
    const now = inTz(new Date(), CALENDAR_TZ);
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    const weekdayIdx = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[now.weekday] ?? 0;
    const monday = new Date(Date.UTC(now.y, now.mo - 1, now.d - (weekdayIdx === 6 ? -1 : weekdayIdx)));
    const weekDates = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(monday);
      d.setUTCDate(monday.getUTCDate() + i);
      return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate() };
    });
    const keyOf = (o) => `${o.y}-${String(o.mo).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;
    const weekKeys = weekDates.map(keyOf);

    const events = [];
    for (const block of ics.split("BEGIN:VEVENT").slice(1)) {
      const body = block.split("END:VEVENT")[0];
      const prop = (name) => body.match(new RegExp(`^${name}[^:]*:(.*)$`, "m"))?.[1]?.trim();
      if (body.match(/^RRULE/m)) continue; // recurring masters not expanded (v1 limitation)
      const startRaw = parseIcsDate(prop("DTSTART"));
      const endRaw = parseIcsDate(prop("DTEND"));
      const title = icsUnescape(prop("SUMMARY")) || "(untitled)";
      if (!startRaw) continue;
      const start = startRaw.local ? startRaw : inTz(startRaw, CALENDAR_TZ);
      const end = endRaw ? (endRaw.local ? endRaw : inTz(endRaw, CALENDAR_TZ)) : null;
      const dayIdx = weekKeys.indexOf(keyOf(start));
      if (dayIdx === -1) continue;
      const startHour = start.h + start.mi / 60;
      const durationH = end && keyOf(end) === keyOf(start) ? Math.max(0.25, end.h + end.mi / 60 - startHour) : 1;
      events.push({ day: dayIdx, startHour, durationH, title, type: "meeting", href: "https://calendar.google.com/calendar/u/0/r/week" });
    }

    const todayIdx = weekKeys.indexOf(keyOf(now));
    const fmt = (o) => `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][o.mo - 1]} ${o.d}`;
    res.json({
      configured: true,
      weekLabel: `${fmt(weekDates[0])} – ${fmt(weekDates[4])}`,
      hours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
      days: dayNames,
      today: todayIdx,
      source: { label: "Google Calendar", href: "https://calendar.google.com/calendar/u/0/r/week" },
      events,
    });
  } catch (e) {
    res.status(502).json({ configured: true, error: e.message });
  }
});

// --- LinkedIn Drafts ---

app.get("/linkedin/drafts", async (req, res) => {
  const limit = Number(req.query.limit || 20);
  const sorted = [...linkedinDrafts].sort((a, b) => {
    const aTs = new Date(a.createdAt || 0).getTime();
    const bTs = new Date(b.createdAt || 0).getTime();
    return bTs - aTs;
  });
  res.json(sorted.slice(0, Number.isFinite(limit) ? limit : 20));
});

app.post("/linkedin/drafts", async (req, res) => {
  const body = req.body || {};
  const incoming = body.result || body;
  const weekOf = incoming.week_of || incoming.weekOf || new Date().toISOString().slice(0, 10);
  const posts = Array.isArray(incoming.posts) ? incoming.posts : [];
  const warning = incoming.warning || null;

  if (!posts.length) {
    return res.status(400).json({ message: "posts array is required" });
  }

  const item = {
    id: crypto.randomUUID(),
    week_of: weekOf,
    posts,
    warning,
    source: incoming.source || "n8n-linkedin-weekly-agent",
    createdAt: new Date().toISOString(),
  };

  linkedinDrafts.push(item);
  await saveLinkedinDrafts();
  res.status(201).json(item);
});

// --- MCP Proxy ---

app.get("/automations", async (_req, res) => {
  const [mcp, n8n] = await Promise.all([fetchMcpAutomations(), fetchN8nWorkflows()]);
  const automations = [...mcp.items, ...n8n.items].sort((a, b) => a.name.localeCompare(b.name));
  res.json({
    ok: true,
    automations,
    sources: {
      mcp: mcp.items.length,
      n8n: n8n.items.length,
    },
    errors: {
      mcp: mcp.error,
      n8n: n8n.error,
    },
  });
});

app.post("/automations/run", async (req, res) => {
  const apiKey = MCP_API_KEYS[0];
  const { automation, params = {}, dryRun = false, kind } = req.body || {};
  if (!automation) {
    return res.status(400).json({ message: "automation name is required" });
  }

  if (kind === "n8n_workflow" || String(automation).startsWith("n8n:")) {
    const workflowId = String(automation).replace(/^n8n:/, "");
    const editorUrl = N8N_URL ? `${N8N_URL}/workflow/${workflowId}` : null;
    return res.status(400).json({
      message: "This n8n workflow cannot be run from this button yet. Open it in n8n.",
      workflowId,
      editorUrl,
    });
  }

  if (!apiKey) {
    return res.status(500).json({ message: "MCP_API_KEY not configured" });
  }

  try {
    const r = await fetch(`${MCP_SERVER_URL.replace(/\/$/, "")}/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({ automation, params, dryRun }),
    });
    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json(data);
    }
    res.json(data);
  } catch (e) {
    console.error("MCP run error:", e);
    res.status(502).json({ message: "Could not reach MCP server" });
  }
});

// --- Business OS Agent Control ---

app.get("/agents/status", async (_req, res) => {
  const { statuses, summary } = await getAgentStatuses();
  const severity = summary.failing.length > 0 ? "error" : summary.warnings.length > 0 ? "warn" : "ok";
  const signal =
    summary.failing.length > 0
      ? `${summary.failing.length} agent${summary.failing.length > 1 ? "s" : ""} need attention`
      : "All Business OS agents are healthy";

  res.json({
    ok: summary.failing.length === 0,
    severity,
    signal,
    summary,
    running: activeAgentRun,
    scheduler: getSchedulerStatus(),
    agents: statuses,
  });
});

app.post("/agents/run", async (req, res) => {
  const requested = String(req.body?.agentId || "all").toLowerCase();
  const { statusCode, payload } = await executeAgentRun(requested, "manual");
  return res.status(statusCode).json(payload);
});

app.get("/systems", async (_req, res) => {
  const toBool = (v) => !!v && String(v).trim().length > 0;
  const portalUrl = process.env.CLIENT_PORTAL_URL || "https://portal.brandedandflow.com";

  res.json({
    email: {
      connected: toBool(process.env.RESEND_API_KEY) || toBool(process.env.SENDGRID_API_KEY),
      provider: toBool(process.env.RESEND_API_KEY)
        ? "Resend"
        : toBool(process.env.SENDGRID_API_KEY)
          ? "SendGrid"
          : "Not set",
      automation: "send-email-notification",
    },
    sms: {
      connected: toBool(process.env.TWILIO_ACCOUNT_SID) && toBool(process.env.TWILIO_AUTH_TOKEN),
      provider: toBool(process.env.TWILIO_ACCOUNT_SID) ? "Twilio" : "Not set",
      automation: "send-sms-notification",
      fromNumber: process.env.TWILIO_FROM_PHONE || process.env.RETELL_FROM_NUMBER || null,
    },
    clientPortal: {
      connected: true,
      provider: "Client Portal",
      url: portalUrl,
    },
    n8n: {
      connected: toBool(N8N_URL) && toBool(N8N_API_KEY),
      url: N8N_URL || null,
    },
    retell: {
      connected: toBool(process.env.RETELL_API_KEY) && toBool(process.env.RETELL_AGENT_ID),
      agentId: process.env.RETELL_AGENT_ID || process.env.RETELL_VOICE_AGENT_ID || null,
    },
  });
});

app.get("/intelligence/plans", async (_req, res) => {
  try {
    const salesPlan = await readPlanDocument({
      id: "sales_plan",
      title: "Branded+Flow Sales Plan",
      textPath: SALES_PLAN_TEXT_PATH,
      pdfPath: SALES_PLAN_PDF_PATH,
    });

    res.json({
      ok: true,
      plans: [salesPlan],
      marketingPlanMode: "converted_to_todo_agents",
    });
  } catch (e) {
    console.error("Plan read error:", e);
    res.status(500).json({ ok: false, message: "Could not load plan documents" });
  }
});

app.get("/intelligence/updates", async (_req, res) => {
  if (!marketingTodoAgents.length) {
    await loadMarketingTodoAgents();
  }

  const [workflows, executions, researchFiles] = await Promise.all([
    fetchN8nWorkflows(),
    fetchN8nExecutions(120),
    getRecentResearchFiles(12),
  ]);

  const workflowNameById = new Map(
    (workflows.items || [])
      .filter((item) => item.workflowId)
      .map((item) => [String(item.workflowId), item.name])
  );

  const receptionist = buildExecutionFeed(
    executions.items || [],
    workflowNameById,
    (name) => /retell|reception|phone|call/i.test(name),
    12
  );

  const manusDaily = buildExecutionFeed(
    executions.items || [],
    workflowNameById,
    (name) => /daily inbox triage|manus|research|linkedin weekly/i.test(name),
    12
  );

  res.json({
    ok: true,
    errors: {
      n8nWorkflows: workflows.error,
      n8nExecutions: executions.error,
    },
    receptionist,
    manusDaily,
    marketingTodoAgents,
    aiResearch: {
      fileCount: researchFiles.length,
      recentFiles: researchFiles,
      workflowSignals: manusDaily.recent
        .filter((item) => /research|daily inbox triage|linkedin/i.test(item.workflowName))
        .slice(0, 10),
    },
  });
});

app.get("/intelligence/market-landscape", async (_req, res) => {
  try {
    const data = await getWebsiteAndMarketSnapshot();
    res.json({
      ok: true,
      signal: data.websiteAnalysis.status === "healthy" ? "Website and market snapshot healthy" : "Website or market snapshot needs attention",
      severity: data.websiteAnalysis.status === "healthy" ? "info" : "warning",
      requiredAction:
        data.websiteAnalysis.status === "healthy"
          ? "No action needed"
          : "Check sitemap/robots accessibility and refresh research feeds",
      sourceStatus: "hub-api, website, research",
      updatedAt: data.updatedAt,
      data,
    });
  } catch (error) {
    console.error("Market landscape intelligence error:", error);
    res.status(502).json({
      ok: false,
      signal: "Could not load website and market landscape snapshot",
      severity: "warning",
      requiredAction: "Check website endpoints and research directory access",
      sourceStatus: "error",
      updatedAt: new Date().toISOString(),
      data: {
        websiteAnalysis: { sitemapLive: false, robotsLive: false, status: "attention" },
        competitiveAnalysis: { researchCount: 0, latestResearchFiles: [] },
        marketAnalysis: { signalsCount: 0, newLeads24h: 0, marketResearchCount: 0 },
      },
    });
  }
});

app.get("/intelligence/workspace", async (_req, res) => {
  try {
    const [branch, porcelain, shortStatus, gitLog] = await Promise.all([
      runShell("git", ["branch", "--show-current"]),
      runShell("git", ["status", "--porcelain"]),
      runShell("git", ["status", "--short", "--branch"]),
      runShell("git", ["log", "--since=1 day ago", "--pretty=format:%h|%an|%s|%cI", "-n", "20"]),
    ]);

    const lines = porcelain ? porcelain.split("\n").filter(Boolean) : [];
    const stagedCount = lines.filter((line) => line[0] && line[0] !== " ").length;
    const unstagedCount = lines.filter((line) => line[1] && line[1] !== " ").length;
    const untrackedCount = lines.filter((line) => line.startsWith("??")).length;
    const changedCount = lines.length;

    const branchLine = (shortStatus || "").split("\n")[0] || "";
    const aheadMatch = branchLine.match(/ahead (\d+)/i);
    const behindMatch = branchLine.match(/behind (\d+)/i);
    const ahead = aheadMatch ? Number(aheadMatch[1]) : 0;
    const behind = behindMatch ? Number(behindMatch[1]) : 0;

    const recentCommits = gitLog
      ? gitLog.split("\n").filter(Boolean).map((row) => {
          const [hash, author, subject, committedAt] = row.split("|");
          return { hash, author, subject, committedAt };
        })
      : [];

    res.json({
      ok: true,
      branch: branch || "unknown",
      workspace: {
        changedCount,
        stagedCount,
        unstagedCount,
        untrackedCount,
      },
      sync: {
        ahead,
        behind,
        unsynced: ahead + behind,
      },
      commitsLast24h: recentCommits.length,
      recentCommits: recentCommits.slice(0, 6),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Workspace intelligence error:", error);
    res.status(500).json({
      ok: false,
      message: "Could not read workspace status",
      updatedAt: new Date().toISOString(),
    });
  }
});

// --- Second Brain ---

function buildAirtableUrl(formula, maxRecords = 20) {
  const params = new URLSearchParams({ filterByFormula: formula, maxRecords: String(maxRecords) });
  params.append("sort[0][field]", "Created At");
  params.append("sort[0][direction]", "desc");
  return `https://api.airtable.com/v0/${SECOND_BRAIN_BASE_ID}/${SECOND_BRAIN_TABLE_ID}?${params}`;
}

function mapIdeaRecord(r) {
  return {
    id: r.id,
    rawText: r.fields["Raw Text"] || "",
    category: r.fields["Category"] || "idea",
    status: r.fields["Status"] || "new",
    tags: r.fields["Tags"] || [],
    aiNotes: r.fields["AI Notes"] || "",
    confidence: r.fields["Confidence"] ?? null,
    source: r.fields["Source"] || "shortcut",
    createdAt: r.fields["Created At"] || null,
  };
}

app.get("/second-brain", async (_req, res) => {
  if (!AIRTABLE_PERSONAL_ACCESS_TOKEN) {
    return res.json({ ok: false, error: "AIRTABLE_PERSONAL_ACCESS_TOKEN not configured", needsReview: [], byCategory: {}, todayCount: 0 });
  }
  const headers = { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` };
  const today = new Date().toISOString().slice(0, 10);
  try {
    const [reviewRes, processedRes, todayRes] = await Promise.all([
      fetch(buildAirtableUrl('{Status}="needs_review"', 20), { headers }),
      fetch(buildAirtableUrl('{Status}="processed"', 20), { headers }),
      (() => {
        const todayParams = new URLSearchParams({
          filterByFormula: `IS_SAME({Created At}, "${today}", "day")`,
          maxRecords: "100",
        });
        ["Created At"].forEach((field) => todayParams.append("fields", field));
        return fetch(
          `https://api.airtable.com/v0/${SECOND_BRAIN_BASE_ID}/${SECOND_BRAIN_TABLE_ID}?${todayParams}`,
          { headers }
        );
      })(),
    ]);
    const [reviewData, processedData, todayData] = await Promise.all([
      reviewRes.json().catch(() => ({})),
      processedRes.json().catch(() => ({})),
      todayRes.json().catch(() => ({})),
    ]);
    const responses = [
      { res: reviewRes, data: reviewData },
      { res: processedRes, data: processedData },
      { res: todayRes, data: todayData },
    ];
    const failed = responses.find(({ res: r }) => !r.ok);
    if (failed) {
      const msg =
        failed.data?.error?.message || `Airtable request failed with status ${failed.res.status}`;
      return res
        .status(failed.res.status >= 500 ? 502 : failed.res.status)
        .json({
          ok: false,
          error: msg,
          needsReview: [],
          byCategory: {},
          todayCount: 0,
        });
    }
    const needsReview = (reviewData.records || []).map(mapIdeaRecord);
    const processed = (processedData.records || []).map(mapIdeaRecord);
    const byCategory = {};
    for (const idea of processed) {
      if (!byCategory[idea.category]) byCategory[idea.category] = [];
      byCategory[idea.category].push(idea);
    }
    res.json({ ok: true, needsReview, byCategory, todayCount: (todayData.records || []).length });
  } catch (e) {
    console.error("Second brain error:", e);
    res.status(500).json({ ok: false, error: e.message, needsReview: [], byCategory: {}, todayCount: 0 });
  }
});

app.post("/second-brain/capture", async (req, res) => {
  const { text, source = "hub" } = req.body || {};
  if (!String(text || "").trim()) return res.status(400).json({ ok: false, error: "text is required" });
  if (!N8N_CAPTURE_WEBHOOK_URL) return res.status(503).json({ ok: false, error: "N8N_CAPTURE_WEBHOOK_URL not configured" });
  try {
    const r = await fetch(N8N_CAPTURE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: String(text).trim(), source }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ ok: false, error: data?.message || `n8n error ${r.status}` });
    res.json({ ok: true, record_id: data.record_id || null });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// --- Intelligence: Marketing ---

const MASTER_BASE_ID = process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
const LEADS_TABLE = process.env.AIRTABLE_LEADS_TABLE || "leads";

app.get("/intelligence/marketing", async (_req, res) => {
  const [workflows, executions, marketingAgentTelemetry, marketingState] = await Promise.all([
    fetchN8nWorkflows(),
    fetchN8nExecutions(60),
    getAgentTelemetry("marketing"),
    readMarketingHubState(),
  ]);

  const workflowNameById = new Map(
    (workflows.items || [])
      .filter((item) => item.workflowId)
      .map((item) => [String(item.workflowId), item.name])
  );

  const marketingFeed = buildExecutionFeed(
    executions.items || [],
    workflowNameById,
    (name) => /linkedin|marketing|content|permit|outreach|newsletter|brief/i.test(name),
    20
  );

  const marketingSummary = summarizeMarketingPosts(marketingState.posts, marketingState.blogPosts);
  const pendingPosts = marketingSummary.pendingPosts;
  const readyToPublish = marketingSummary.readyToPublish;
  const latestContentWeek = marketingSummary.latestContentAt
    ? new Date(marketingSummary.latestContentAt).toISOString().slice(0, 10)
    : null;

  const n8nConnected = !workflows.error && !executions.error;
  const recentErrors = marketingFeed.errorRuns;

  let signal, severity, requiredAction;
  if (!n8nConnected) {
    signal = "n8n connection unavailable — marketing workflow state unknown";
    severity = "warning";
    requiredAction = "Check n8n connectivity at n8n-automation-r6iy.onrender.com";
  } else if (recentErrors > 0) {
    signal = `${recentErrors} marketing workflow error${recentErrors > 1 ? "s" : ""} detected`;
    severity = "action";
    requiredAction = "Review failed workflows in n8n and resolve errors";
  } else if (readyToPublish > 0) {
    signal = `${readyToPublish} approved marketing item${readyToPublish > 1 ? "s" : ""} waiting to publish`;
    severity = "action";
    requiredAction = "Open Marketing OS and publish the approved items";
  } else if (pendingPosts > 0) {
    signal = `${pendingPosts} marketing draft${pendingPosts > 1 ? "s" : ""} pending approval`;
    severity = "action";
    requiredAction = "Review and approve content in the marketing queue";
  } else if (marketingFeed.totalRuns > 0) {
    signal = `${marketingFeed.totalRuns} marketing workflow run${marketingFeed.totalRuns > 1 ? "s" : ""} — all healthy`;
    severity = "info";
    requiredAction = "No action needed";
  } else {
    signal = "No marketing workflows have run recently";
    severity = "info";
    requiredAction = "Verify marketing automation workflows are active in n8n";
  }
  const interventionQueue = buildMarketingInterventionQueue({
    marketingFeed,
    marketingSummary,
    signalCount: marketingState.signals.length,
    requiredAction,
    signal,
    severity,
    sourceStatus: n8nConnected ? "connected" : "unavailable",
  });

  res.json({
    ok: true,
    signal,
    severity,
    requiredAction,
    sourceStatus: n8nConnected ? "connected" : "unavailable",
    updatedAt: new Date().toISOString(),
    data: {
      workflowRuns: marketingFeed,
      linkedinDraftsCount: marketingSummary.platformCounts.linkedin || 0,
      pendingPosts,
      readyToPublish,
      publishedPosts: marketingSummary.publishedPosts,
      blogLibraryCount: marketingSummary.blogLibraryCount,
      queueCounts: marketingSummary.queueCounts,
      platformCounts: marketingSummary.platformCounts,
      signalCount: marketingState.signals.length,
      lastSignalScanAt: marketingState.lastSignalScanAt,
      latestContentWeek,
      agentTelemetry: marketingAgentTelemetry,
      interventionQueue,
    },
  });
});

// --- Intelligence: Sales ---

app.get("/intelligence/sales", async (_req, res) => {
  const salesAgentTelemetry = await getAgentTelemetry("sales");
  const localSalesData = await readJsonFileSafe(SALES_AGENT_LEADS_FILE);
  const localLeads = Array.isArray(localSalesData?.leads) ? localSalesData.leads.map(normalizeSalesLead) : [];

  if (!AIRTABLE_PERSONAL_ACCESS_TOKEN && localLeads.length === 0) {
    const interventionQueue = buildSalesInterventionQueue({
      leads: [],
      requiredAction: "Set AIRTABLE_PERSONAL_ACCESS_TOKEN in Render environment",
      salesAgentTelemetry,
    });
    return res.json({
      ok: false,
      signal: "Airtable not configured",
      severity: "warning",
      requiredAction: "Set AIRTABLE_PERSONAL_ACCESS_TOKEN in Render environment",
      sourceStatus: "not_configured",
      updatedAt: null,
      data: {
        leads: [],
        statusCounts: {},
        recentCount: 0,
        newCount: 0,
        approvalQueueCount: 0,
        blockedCount: 0,
        freshnessMinutes: null,
        nextBestAction: "Set AIRTABLE_PERSONAL_ACCESS_TOKEN in Render environment",
        agentTelemetry: salesAgentTelemetry,
        interventionQueue,
      },
    });
  }

  try {
    let airtableLeads = [];
    let sourceStatus = "connected";

    if (AIRTABLE_PERSONAL_ACCESS_TOKEN) {
      const params = new URLSearchParams({ maxRecords: "50" });

      const url = `https://api.airtable.com/v0/${MASTER_BASE_ID}/${encodeURIComponent(LEADS_TABLE)}?${params}`;
      const r = await fetch(url, {
        headers: { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` },
      });

      if (!r.ok) {
        const errData = await r.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `Airtable error ${r.status}`);
      }

      const airtableData = await r.json();
      airtableLeads = (airtableData.records || [])
        .map((rec) =>
        normalizeSalesLead({
          id: rec.id,
          name:
            [rec.fields["First Name"], rec.fields["Last Name"]].filter(Boolean).join(" ") ||
            rec.fields["Name"] ||
            "Unknown",
          email: rec.fields["Email"] || null,
          status: rec.fields["Status"] || "New",
          source: rec.fields["Source"] || null,
          city: rec.fields["City"] || null,
          qualificationScore: rec.fields["Qualification Score"] ?? null,
          createdAt:
            rec.fields["Created"] ||
            rec.fields["Created At"] ||
            rec.fields["Created Date"] ||
            rec.fields["created_at"] ||
            null,
        })
      )
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 20);
    } else {
      sourceStatus = "local-cache";
    }

    const records = localLeads.length > 0 ? localLeads : airtableLeads;
    const statusCounts = countBy(records, (lead) => lead.status);
    const stageCounts = countBy(records, (lead) => lead.stage);
    const newLeads = records.filter((l) => toLower(l.status) === "new").length;
    const actionableLeads = records.filter((l) => ["new", "contacted", "approved-pending-send", "sent"].includes(toLower(l.status))).length;
    const scoredCount = records.filter((l) => l.scoreTotal != null || l.score != null || l.qualificationScore != null).length;
    const replyCount = records.filter((l) => l.stage === "Replied").length;
    const bookedCount = records.filter((l) => l.stage === "Booked").length;
    const proposalCount = records.filter((l) => l.stage === "Proposal Sent").length;
    const handoffCount = records.filter((l) => l.stage === "Onboarding").length;
    const approvedCount = records.filter((l) => l.stage === "Approved").length;
    const approvalQueueCount = records.filter(
      (l) => toLower(l.status) === "approved-pending-send" || l.stage === "Approved"
    ).length;
    const blockedCount = records.filter((l) => (l.blockedReasons || []).length > 0).length;
    const timestamps = records
      .map((l) => l.updatedAt || l.createdAt)
      .filter(Boolean)
      .map((ts) => new Date(ts).getTime())
      .filter((ms) => Number.isFinite(ms) && ms > 0);
    const freshestMs = timestamps.length ? Math.max(...timestamps) : null;
    const freshnessMinutes = freshestMs ? Math.max(0, Math.round((Date.now() - freshestMs) / 60000)) : null;

    let signal, severity, requiredAction;
    if (salesAgentTelemetry && salesAgentTelemetry.ok === false) {
      signal = `Sales agent needs attention: ${salesAgentTelemetry.signal}`;
      severity = "action";
      requiredAction = "Open Agent Control and run Sales after fixing the reported error";
    } else if (proposalCount > 0) {
      signal = `${proposalCount} lead${proposalCount > 1 ? "s" : ""} in proposal stage`;
      severity = "action";
      requiredAction = "Review open proposals and move interested leads toward signature";
    } else if (bookedCount > 0) {
      signal = `${bookedCount} booked call${bookedCount > 1 ? "s" : ""} in the pipeline`;
      severity = "action";
      requiredAction = "Prepare for booked calls and send follow-up notes immediately after";
    } else if (replyCount > 0) {
      signal = `${replyCount} replied lead${replyCount > 1 ? "s" : ""} need${replyCount === 1 ? "s" : ""} response`;
      severity = "action";
      requiredAction = "Review replied leads and approve the next response";
    } else if (approvedCount > 0) {
      signal = `${approvedCount} approved outreach draft${approvedCount > 1 ? "s" : ""} waiting to send`;
      severity = "warning";
      requiredAction = "Send approved outreach so the pipeline keeps moving";
    } else if (records.length === 0) {
      signal = "No leads in pipeline";
      severity = "info";
      requiredAction = "No action needed";
    } else if (newLeads > 0) {
      signal = `${newLeads} new lead${newLeads > 1 ? "s" : ""} require${newLeads === 1 ? "s" : ""} follow-up`;
      severity = "action";
      requiredAction = `Contact ${newLeads} new lead${newLeads > 1 ? "s" : ""} within 24 hours`;
    } else if (actionableLeads > 0) {
      signal = `${actionableLeads} lead${actionableLeads > 1 ? "s" : ""} in active outreach`;
      severity = "warning";
      requiredAction = "Review pipeline for stale contacts";
    } else {
      signal = `${records.length} lead${records.length > 1 ? "s" : ""} in pipeline — no immediate action`;
      severity = "info";
      requiredAction = "Monitor pipeline for new activity";
    }

    const nextBestAction = requiredAction;
    const interventionQueue = buildSalesInterventionQueue({
      leads: records,
      requiredAction,
      salesAgentTelemetry,
    });

    res.json({
      ok: true,
      signal,
      severity,
      requiredAction,
      sourceStatus,
      updatedAt: new Date().toISOString(),
      data: {
        leads: records,
        statusCounts,
        stageCounts,
        recentCount: records.length,
        newCount: newLeads,
        approvalQueueCount,
        blockedCount,
        freshnessMinutes,
        nextBestAction,
        scoredCount,
        replyCount,
        bookedCount,
        proposalCount,
        handoffCount,
        agentTelemetry: salesAgentTelemetry,
        interventionQueue,
      },
    });
  } catch (e) {
    console.error("Sales intelligence error:", e);
    if (localLeads.length > 0) {
      const stageCounts = countBy(localLeads, (lead) => lead.stage);
      const fallbackAction = "Check Airtable connectivity, but continue reviewing the cached pipeline";
      const interventionQueue = buildSalesInterventionQueue({
        leads: localLeads,
        requiredAction: fallbackAction,
        salesAgentTelemetry,
      });
      return res.json({
        ok: true,
        signal: "Showing cached sales pipeline while Airtable is unavailable",
        severity: "warning",
        requiredAction: fallbackAction,
        sourceStatus: "local-cache",
        updatedAt: new Date().toISOString(),
        data: {
          leads: localLeads,
          statusCounts: countBy(localLeads, (lead) => lead.status),
          stageCounts,
          recentCount: localLeads.length,
          newCount: localLeads.filter((lead) => toLower(lead.status) === "new").length,
          approvalQueueCount: localLeads.filter((lead) => toLower(lead.status) === "approved-pending-send" || lead.stage === "Approved").length,
          blockedCount: localLeads.filter((lead) => (lead.blockedReasons || []).length > 0).length,
          freshnessMinutes: (() => {
            const ts = localLeads
              .map((lead) => lead.updatedAt || lead.createdAt)
              .filter(Boolean)
              .map((value) => new Date(value).getTime())
              .filter((ms) => Number.isFinite(ms) && ms > 0);
            if (!ts.length) return null;
            return Math.max(0, Math.round((Date.now() - Math.max(...ts)) / 60000));
          })(),
          nextBestAction: fallbackAction,
          scoredCount: localLeads.filter((lead) => lead.scoreTotal != null || lead.score != null || lead.qualificationScore != null).length,
          replyCount: localLeads.filter((lead) => lead.stage === "Replied").length,
          bookedCount: localLeads.filter((lead) => lead.stage === "Booked").length,
          proposalCount: localLeads.filter((lead) => lead.stage === "Proposal Sent").length,
          handoffCount: localLeads.filter((lead) => lead.stage === "Onboarding").length,
          agentTelemetry: salesAgentTelemetry,
          interventionQueue,
        },
        error: e.message,
      });
    }
    const failedAction = "Check Airtable connectivity and API token";
    const interventionQueue = buildSalesInterventionQueue({
      leads: [],
      requiredAction: failedAction,
      salesAgentTelemetry,
    });
    res.status(502).json({
      ok: false,
      signal: "Could not load lead pipeline",
      severity: "warning",
      requiredAction: failedAction,
      sourceStatus: "error",
      updatedAt: null,
      data: {
        leads: [],
        statusCounts: {},
        recentCount: 0,
        newCount: 0,
        approvalQueueCount: 0,
        blockedCount: 0,
        freshnessMinutes: null,
        nextBestAction: failedAction,
        agentTelemetry: salesAgentTelemetry,
        interventionQueue,
      },
      error: e.message,
    });
  }
});

// --- Intelligence: Financial ---

app.get("/intelligence/financial", async (_req, res) => {
  const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

  if (!STRIPE_SECRET_KEY) {
    return res.json({
      ok: true,
      signal: "No live financial data yet",
      severity: "info",
      requiredAction: "Set STRIPE_SECRET_KEY in Render environment to enable financial intelligence",
      sourceStatus: "not_configured",
      updatedAt: null,
      data: {
        note: "Financial Intelligence agent planned. Set STRIPE_SECRET_KEY to activate.",
      },
    });
  }

  const stripeAuth = "Basic " + Buffer.from(STRIPE_SECRET_KEY + ":").toString("base64");

  try {
    const [chargesRes, balanceRes] = await Promise.all([
      fetch("https://api.stripe.com/v1/charges?limit=5", {
        headers: { Authorization: stripeAuth },
      }),
      fetch("https://api.stripe.com/v1/balance", {
        headers: { Authorization: stripeAuth },
      }),
    ]);

    if (!chargesRes.ok || !balanceRes.ok) {
      const errText = await chargesRes.text().catch(() => "");
      throw new Error(`Stripe error ${chargesRes.status}: ${errText}`);
    }

    const [chargesData, balanceData] = await Promise.all([
      chargesRes.json(),
      balanceRes.json(),
    ]);

    const recentCharges = (chargesData.data || []).map((c) => ({
      id: c.id,
      amount: c.amount,
      currency: c.currency,
      status: c.status,
      description: c.description || null,
      customer: c.customer || null,
      created: c.created,
    }));

    // Sum charges from the last 30 days (amounts in cents)
    const thirtyDaysAgo = Math.floor(Date.now() / 1000) - 30 * 24 * 60 * 60;
    const totalLast30Days =
      recentCharges
        .filter((c) => c.status === "succeeded" && c.created >= thirtyDaysAgo)
        .reduce((sum, c) => sum + c.amount, 0);

    let signal, severity, requiredAction;
    if (recentCharges.length === 0) {
      signal = "No recent Stripe charges";
      severity = "info";
      requiredAction = "No action needed";
    } else if (recentCharges.some((c) => c.status === "failed")) {
      const failedCount = recentCharges.filter((c) => c.status === "failed").length;
      signal = `${failedCount} failed charge${failedCount > 1 ? "s" : ""} in recent transactions`;
      severity = "action";
      requiredAction = `Review ${failedCount} failed charge${failedCount > 1 ? "s" : ""} in Stripe dashboard`;
    } else {
      signal = `$${totalLast30Days.toFixed(2)} collected in last 30 days — ${recentCharges.length} recent charges`;
      severity = "info";
      requiredAction = "No action needed";
    }

    res.json({
      ok: true,
      signal,
      severity,
      requiredAction,
      sourceStatus: "stripe-live",
      updatedAt: new Date().toISOString(),
      data: {
        recentCharges,
        balance: {
          available: balanceData.available || [],
          pending: balanceData.pending || [],
        },
        totalLast30Days,
      },
    });
  } catch (e) {
    console.error("Financial intelligence error:", e);
    res.status(502).json({
      ok: false,
      signal: "Could not load Stripe financial data",
      severity: "warning",
      requiredAction: "Check STRIPE_SECRET_KEY and Stripe connectivity",
      sourceStatus: "error",
      updatedAt: null,
      data: { recentCharges: [], balance: {}, totalLast30Days: 0 },
      error: e.message,
    });
  }
});

// --- Intelligence: Spend & Costs (subscriptions, fees, cards) ---
const COSTS_FILE = path.join(REPO_ROOT, "hub", "outputs", "company", "finance", "costs.json");

app.get("/intelligence/spend", async (_req, res) => {
  try {
    const raw = await readFile(COSTS_FILE, "utf-8");
    const costs = JSON.parse(raw);

    const subs = Array.isArray(costs.subscriptions) ? costs.subscriptions : [];
    const isFailing = (s) => /FAIL|UNPAID|DECLINED|LIEN/i.test(s.standing || "");
    const isKill = (s) => /^KILL/i.test(s.rec || "");
    const failingCount = subs.filter(isFailing).length;
    const killSavings = subs.filter(isKill).reduce((sum, s) => sum + (s.monthly || 0), 0);

    const t = costs.totals || {};
    const signal = `$${(t.recurringMonthly || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}/mo recurring — ${failingCount} subscription${failingCount === 1 ? "" : "s"} failing, $${killSavings.toFixed(2)}/mo in clear kills`;
    const severity = (costs.urgent || []).some((u) => u.severity === "error") ? "action" : failingCount > 0 ? "warn" : "ok";

    res.json({
      ok: true,
      signal,
      severity,
      updatedAt: costs.meta?.lastReviewed || null,
      data: { ...costs, computed: { failingCount, killSavings } },
    });
  } catch (e) {
    console.error("Spend intelligence error:", e);
    res.status(500).json({
      ok: false,
      signal: "Could not load spend & costs data",
      severity: "warning",
      requiredAction: "Check hub/outputs/company/finance/costs.json",
      data: null,
      error: e.message,
    });
  }
});

// --- Intelligence: Hub Wiring (setup tracker) ---
const HUB_WIRING_FILE = path.join(REPO_ROOT, "hub", "outputs", "company", "setup", "hub-wiring.json");

app.get("/intelligence/hub-wiring", async (_req, res) => {
  try {
    const raw = await readFile(HUB_WIRING_FILE, "utf-8");
    const wiring = JSON.parse(raw);

    const items = Array.isArray(wiring.items) ? wiring.items : [];
    const count = (st) => items.filter((i) => i.status === st).length;
    const live = count("live");
    const blocked = count("blocked") + count("not_wired");
    const inProgress = count("in_progress");

    const signal = `${live} wired & working · ${blocked} waiting on you · ${inProgress} being built`;
    const severity = blocked > 0 ? "warn" : "ok";

    res.json({
      ok: true,
      signal,
      severity,
      updatedAt: wiring.meta?.lastReviewed || null,
      data: { ...wiring, computed: { live, blocked, inProgress } },
    });
  } catch (e) {
    console.error("Hub wiring intelligence error:", e);
    res.status(500).json({
      ok: false,
      signal: "Could not load Hub Wiring data",
      severity: "warning",
      requiredAction: "Check hub/outputs/company/setup/hub-wiring.json",
      data: null,
      error: e.message,
    });
  }
});

// --- Intelligence: Communication ---

app.get("/intelligence/communication", async (_req, res) => {
  const RETELL_API_KEY = process.env.RETELL_API_KEY;
  const RETELL_AGENT_ID = process.env.RETELL_AGENT_ID || process.env.RETELL_VOICE_AGENT_ID;
  const apiKey = MCP_API_KEYS[0] || null;

  // A0. Cowork-posted comms brief — preferred when fresh (under 24h).
  // An empty emails array means "no brief" and falls through to the live pull.
  let emailResult = { count: 0, unread: 0, recent: [] };
  let emailError = null;
  const postedBrief = commsBriefStore;
  const briefAgeMs = postedBrief?.receivedAt
    ? Date.now() - new Date(postedBrief.receivedAt).getTime()
    : Infinity;
  const briefUsed =
    Array.isArray(postedBrief?.emails) && postedBrief.emails.length > 0 && briefAgeMs < 24 * 60 * 60 * 1000;
  if (briefUsed) {
    emailResult = {
      count: postedBrief.counts?.total ?? postedBrief.emails.length,
      unread: postedBrief.counts?.unread ?? postedBrief.emails.length,
      recent: postedBrief.emails.slice(0, 5).map((m, i) => ({
        id: m.id || `brief-${i}`,
        subject: m.subject || "(no subject)",
        from: m.from || "",
        receivedAt: m.receivedAt || postedBrief.receivedAt,
        category: m.category || "fyi",
      })),
    };
  }

  // A. Outlook email digest via MCP (fallback when no fresh brief)
  if (!briefUsed) try {
    const mcpRes = await fetch(`${MCP_SERVER_URL.replace(/\/$/, "")}/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "X-API-Key": apiKey } : {}),
      },
      body: JSON.stringify({
        automation: "fetch-and-triage-outlook-inbox",
        params: { top_outlook: 5, top_gmail: 0 },
      }),
    });
    if (mcpRes.ok) {
      const mcpData = await mcpRes.json();
      const counts = mcpData?.result?.counts || mcpData?.counts || {};
      const byMailbox = mcpData?.result?.byMailbox || mcpData?.byMailbox || {};
      const outlookMsgs = [
        ...(byMailbox?.outlook?.urgent || []),
        ...(byMailbox?.outlook?.action || []),
        ...(byMailbox?.outlook?.fyi || []),
      ];
      emailResult = {
        count: counts.total || 0,
        unread: counts.total || 0,
        recent: outlookMsgs.slice(0, 5).map((m) => ({
          id: m.id,
          subject: m.subject,
          from: m.from,
          receivedAt: m.receivedAt,
          category: m.category,
        })),
      };
    } else {
      emailError = `MCP responded ${mcpRes.status}`;
    }
  } catch (e) {
    emailError = e.message;
    console.warn("[/intelligence/communication] Outlook fetch failed:", e.message);
  }

  // B. Retell receptionist status + recent calls
  // Gate on the API key only — list-calls needs no agent id, and the agent id
  // may live under RETELL_VOICE_AGENT_ID rather than RETELL_AGENT_ID.
  const RETELL_RECEPTIONIST_AGENT_ID = RETELL_AGENT_ID || process.env.RETELL_VOICE_AGENT_ID;
  let receptionistResult = { live: false, agentName: null, recentCalls: [] };
  let receptionistError = null;
  if (RETELL_API_KEY) {
    try {
      if (RETELL_RECEPTIONIST_AGENT_ID) {
        const retellRes = await fetch(
          `https://api.retellai.com/get-agent/${RETELL_RECEPTIONIST_AGENT_ID}`,
          { headers: { Authorization: `Bearer ${RETELL_API_KEY}` } }
        );
        if (retellRes.ok) {
          const agentData = await retellRes.json();
          receptionistResult = {
            live: agentData?.is_published === true || agentData?.status === "active",
            agentName: agentData?.agent_name || agentData?.name || null,
            recentCalls: [],
          };
        } else {
          receptionistError = `Retell responded ${retellRes.status}`;
        }
      }
      const callsRes = await fetch("https://api.retellai.com/v2/list-calls", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RETELL_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ limit: 10, sort_order: "descending" }),
      });
      if (callsRes.ok) {
        const calls = await callsRes.json();
        receptionistResult.recentCalls = (Array.isArray(calls) ? calls : []).map((c) => ({
          id: c.call_id,
          from: c.from_number || "web call",
          startedAt: c.start_timestamp ? new Date(c.start_timestamp).toISOString() : null,
          durationSec:
            c.start_timestamp && c.end_timestamp
              ? Math.round((c.end_timestamp - c.start_timestamp) / 1000)
              : null,
          status: c.call_status || null,
          disconnectionReason: c.disconnection_reason || null,
          summary: c.call_analysis?.call_summary || null,
          sentiment: c.call_analysis?.user_sentiment || null,
        }));
      } else if (!receptionistError) {
        receptionistError = `Retell list-calls responded ${callsRes.status}`;
      }
      // Calls are flowing → the line is live, even if get-agent reported the
      // unpublished draft head (the published version answers the phone).
      if (receptionistResult.recentCalls.length > 0) {
        receptionistResult.live = true;
      }
    } catch (e) {
      receptionistError = e.message;
      console.warn("[/intelligence/communication] Retell fetch failed:", e.message);
    }
  } else {
    receptionistError = "RETELL_API_KEY not configured";
  }

  // C. SMS count — query Airtable communications log
  let smsResult = { recentCount: 0 };
  let smsError = null;
  if (AIRTABLE_PERSONAL_ACCESS_TOKEN) {
    try {
      const smsParams = new URLSearchParams({ maxRecords: "20" });
      smsParams.append("sort[0][field]", "Created");
      smsParams.append("sort[0][direction]", "desc");
      const smsUrl = `https://api.airtable.com/v0/${MASTER_BASE_ID}/communications?${smsParams}`;
      const smsRes = await fetch(smsUrl, {
        headers: { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` },
      });
      if (smsRes.ok) {
        const smsData = await smsRes.json();
        const smsRecords = (smsData.records || []).filter(
          (r) => (r.fields["Type"] || r.fields["Channel"] || "").toLowerCase() === "sms"
        );
        smsResult = { recentCount: smsRecords.length };
      } else {
        smsError = `Airtable SMS responded ${smsRes.status}`;
      }
    } catch (e) {
      smsError = e.message;
      console.warn("[/intelligence/communication] SMS fetch failed:", e.message);
    }
  } else {
    smsError = "AIRTABLE_PERSONAL_ACCESS_TOKEN not configured";
  }

  // Build signal
  let signal, severity, requiredAction;
  const urgentEmails = emailResult.recent.filter((m) => m.category === "urgent").length;
  const actionEmails = emailResult.recent.filter((m) => m.category === "action").length;

  if (emailError && receptionistError) {
    signal = "Communication data unavailable — inbox and receptionist unreachable";
    severity = "warning";
    requiredAction = "Check MCP server connectivity and Retell credentials";
  } else if (urgentEmails > 0) {
    signal = `${urgentEmails} urgent email${urgentEmails > 1 ? "s" : ""} require immediate attention`;
    severity = "action";
    requiredAction = `Reply to ${urgentEmails} urgent email${urgentEmails > 1 ? "s" : ""} today`;
  } else if (actionEmails > 0) {
    signal = `${actionEmails} email${actionEmails > 1 ? "s" : ""} need a reply or decision`;
    severity = "warning";
    requiredAction = `Review and respond to ${actionEmails} action-needed email${actionEmails > 1 ? "s" : ""}`;
  } else {
    signal = `Inbox clear — receptionist ${receptionistResult.live ? "live" : "inactive"}`;
    severity = "info";
    requiredAction = "No action needed";
  }

  const sourceStatus = [
    briefUsed ? "email:cowork-brief" : emailError ? "email:error" : "email:ok",
    receptionistError ? "receptionist:error" : "receptionist:ok",
    smsError ? "sms:error" : "sms:ok",
  ].join(", ");

  const communicationTasks = tasks.filter((task) => {
    const src = String(task.source || "").toLowerCase();
    return src.includes("email") || src.includes("sms") || src.includes("outlook") || src.includes("communication");
  });
  const pendingCount = communicationTasks.filter((task) => !(task.completed || task.done)).length;
  const completedCount = communicationTasks.filter((task) => task.completed || task.done).length;

  res.json({
    ok: true,
    signal,
    severity,
    requiredAction,
    sourceStatus,
    updatedAt: new Date().toISOString(),
    data: {
      emails: emailResult,
      receptionist: receptionistResult,
      sms: smsResult,
      tasks: {
        pending: pendingCount,
        completed: completedCount,
      },
      brief: briefUsed
        ? {
            summary: postedBrief.summary || null,
            items: postedBrief.items || [],
            statuses: postedBrief.statuses || [],
            generatedAt: postedBrief.generatedAt || postedBrief.receivedAt,
            source: "cowork",
          }
        : null,
    },
    _errors: {
      email: emailError || null,
      receptionist: receptionistError || null,
      sms: smsError || null,
    },
  });
});

// --- Morning Brief ---

app.get("/morning-brief", async (_req, res) => {
  const needsAttention = [];
  let systemsLive = 0;
  const systemsTotal = 3;
  let overnightRuns = { success: 0, error: 0, total: 0 };
  let pendingTasks = 0;
  let overdueTasks = 0;
  let overnightLeads = 0;

  // Systems health
  const checks = [
    { name: "MCP", url: MCP_SERVER_URL + "/health" },
    { name: "Hub API", url: "http://localhost:" + PORT + "/health" },
  ];
  for (const svc of checks) {
    try {
      const r = await fetch(svc.url, { signal: AbortSignal.timeout(5000) });
      if (r.ok) systemsLive++;
      else needsAttention.push(`${svc.name} returned ${r.status}`);
    } catch { needsAttention.push(`${svc.name} is down`); }
  }
  // n8n
  if (N8N_URL && N8N_API_KEY) {
    try {
      const r = await fetch(`${N8N_URL}/healthz`, { signal: AbortSignal.timeout(5000) });
      if (r.ok) systemsLive++;
      else needsAttention.push("n8n returned " + r.status);
    } catch { needsAttention.push("n8n is down"); }
  }

  // n8n overnight runs (since midnight UTC)
  if (N8N_URL && N8N_API_KEY) {
    try {
      const r = await fetch(`${N8N_URL}/api/v1/executions?limit=50`, {
        headers: { "X-N8N-API-KEY": N8N_API_KEY },
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        const execs = ((await r.json()).data || []);
        const midnight = new Date();
        midnight.setHours(0, 0, 0, 0);
        const overnight = execs.filter((e) => new Date(e.startedAt) >= midnight);
        // n8n sets stoppedAt on EVERY completed run — success included. Only
        // status (error/crashed) or finished:false after stopping means failure;
        // the old stoppedAt check counted every keepalive ping as a failure.
        const isError = (e) =>
          e.status === "error" || e.status === "crashed" || (e.stoppedAt && e.finished === false);
        overnightRuns.total = overnight.length;
        overnightRuns.error = overnight.filter(isError).length;
        overnightRuns.success = overnight.length - overnightRuns.error;
        if (overnightRuns.error > 0) needsAttention.push(`${overnightRuns.error} n8n workflows failed overnight`);
      }
    } catch {}
  }

  // Tasks
  const today = new Date().toISOString().split("T")[0];
  pendingTasks = tasks.filter((t) => !t.completed).length;
  overdueTasks = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < today).length;
  if (overdueTasks > 0) needsAttention.push(`${overdueTasks} overdue task${overdueTasks > 1 ? "s" : ""}`);

  // Overnight leads from Airtable
  if (AIRTABLE_PERSONAL_ACCESS_TOKEN) {
    try {
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      const formula = encodeURIComponent(`IS_AFTER({Created Date}, "${midnight.toISOString().split("T")[0]}")`);
      const masterBase = process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
      const leadsTable = process.env.AIRTABLE_LEADS_TABLE || "tblgBfPe1cOgwnQHr";
      const r = await fetch(
        `https://api.airtable.com/v0/${masterBase}/${leadsTable}?filterByFormula=${formula}&maxRecords=20`,
        { headers: { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(8000) }
      );
      if (r.ok) {
        const data = await r.json();
        overnightLeads = (data.records || []).length;
        if (overnightLeads > 0) needsAttention.push(`${overnightLeads} new lead${overnightLeads > 1 ? "s" : ""} overnight`);
      }
    } catch {}
  }

  const severity = needsAttention.length > 2 ? "action" : needsAttention.length > 0 ? "warning" : "info";
  const signal = needsAttention.length === 0
    ? `All clear — ${systemsLive}/${systemsTotal} systems live, ${pendingTasks} tasks pending`
    : `${needsAttention.length} item${needsAttention.length > 1 ? "s" : ""} need attention`;

  res.json({
    ok: true,
    signal,
    severity,
    updatedAt: new Date().toISOString(),
    data: { overnightRuns, pendingTasks, overdueTasks, systemsLive, systemsTotal, overnightLeads, needsAttention },
  });
});

// --- Intelligence: Clients ---

app.get("/intelligence/clients", async (_req, res) => {
  if (!AIRTABLE_PERSONAL_ACCESS_TOKEN) {
    return res.json({
      ok: true,
      signal: "Airtable not configured",
      severity: "info",
      requiredAction: "Set AIRTABLE_PERSONAL_ACCESS_TOKEN to enable client intelligence",
      sourceStatus: "not_configured",
      updatedAt: null,
      data: { activeClients: [], totalActive: 0, pipelineCount: 0, needsAction: [] },
    });
  }

  const masterBase = process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
  const leadsTable = process.env.AIRTABLE_LEADS_TABLE || "tblgBfPe1cOgwnQHr";

  try {
    // Active clients
    const activeFormula = encodeURIComponent(`{Status}="Active Client"`);
    const activeRes = await fetch(
      `https://api.airtable.com/v0/${masterBase}/${leadsTable}?filterByFormula=${activeFormula}&maxRecords=20`,
      { headers: { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(8000) }
    );
    const activeData = activeRes.ok ? await activeRes.json() : { records: [] };
    const activeClients = (activeData.records || []).map((r) => ({
      id: r.id,
      name: `${r.fields["First Name"] || ""} ${r.fields["Last Name"] || ""}`.trim() || r.fields["City"] || "Client",
      industry: r.fields["Industry"] || r.fields["Source"] || "",
      status: r.fields["Status"] || "Active",
      phase: r.fields["Phase"] || r.fields["Follow-up Status"] || "Active",
      lastActivity: r.fields["Last Follow-up"] || null,
    }));

    // Pipeline count
    const pipelineFormula = encodeURIComponent(
      `AND({Status}!="Active Client", {Status}!="Closed Lost", {Status}!="", {Email}!="")`
    );
    const pipelineRes = await fetch(
      `https://api.airtable.com/v0/${masterBase}/${leadsTable}?filterByFormula=${pipelineFormula}&maxRecords=100`,
      { headers: { Authorization: `Bearer ${AIRTABLE_PERSONAL_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(8000) }
    );
    const pipelineData = pipelineRes.ok ? await pipelineRes.json() : { records: [] };
    const pipelineCount = (pipelineData.records || []).length;

    const needsAction = [];
    const staleClients = activeClients.filter((c) => {
      if (!c.lastActivity) return true;
      const daysSince = (Date.now() - new Date(c.lastActivity).getTime()) / (1000 * 60 * 60 * 24);
      return daysSince > 14;
    });
    if (staleClients.length > 0) {
      needsAction.push(`${staleClients.length} client${staleClients.length > 1 ? "s" : ""} with no activity in 14+ days`);
    }

    const severity = needsAction.length > 0 ? "warning" : "info";
    const signal = `${activeClients.length} active client${activeClients.length !== 1 ? "s" : ""}, ${pipelineCount} in pipeline`;
    const requiredAction = needsAction.length > 0 ? needsAction[0] : "No action needed";

    res.json({
      ok: true,
      signal,
      severity,
      requiredAction,
      sourceStatus: "connected",
      updatedAt: new Date().toISOString(),
      data: { activeClients, totalActive: activeClients.length, pipelineCount, needsAction },
    });
  } catch (e) {
    console.error("Client intelligence error:", e);
    res.status(502).json({
      ok: false,
      signal: "Could not load client data",
      severity: "warning",
      requiredAction: "Check Airtable configuration",
      sourceStatus: "error",
      updatedAt: new Date().toISOString(),
      data: { activeClients: [], totalActive: 0, pipelineCount: 0, needsAction: [] },
    });
  }
});

// --- Startup ---

async function start() {
  await loadTasks();
  await loadLinkedinDrafts();
  await loadStatusOverrides();
  await loadCalendarWeek();
  await loadCommsBrief();
  await loadMarketingTodoAgents();
  await seedMarketingTodoTasks();
  startAgentScheduler();
  app.listen(PORT, () => {
    console.log(`BrandedFlow Hub API listening on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== "test") {
  start().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

export { buildUnifiedInterventionQueue, buildMarketingInterventionQueue, buildSalesInterventionQueue };
