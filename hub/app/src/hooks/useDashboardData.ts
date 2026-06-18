import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

type Severity = "info" | "warning" | "action" | "error";

type Envelope<T> = {
  ok: boolean;
  signal: string;
  severity: Severity;
  updatedAt: string | null;
  data: T;
};

export type MorningBriefData = {
  overnightRuns: { success: number; error: number; total: number };
  pendingTasks: number;
  overdueTasks: number;
  systemsLive: number;
  systemsTotal: number;
  overnightLeads: number;
  needsAttention: string[];
};

export type SalesLead = {
  id: string;
  name: string;
  email: string | null;
  status: string;
  stage: string | null;
  source: string | null;
  qualificationScore: number | null;
  replyStatus: string | null;
  meetingBooked: boolean;
  proposalStatus: string | null;
  handoffStatus: string | null;
  clientId: string | null;
  createdAt: string;
  updatedAt: string | null;
  blockedReasons: string[];
};

export type SalesData = { leads: SalesLead[]; approvalQueueCount?: number };

export type MarketingData = {
  workflowRuns: { totalRuns: number; successRuns: number; errorRuns: number; lastRunAt: string | null };
  linkedinDraftsCount: number;
  pendingPosts: number;
  readyToPublish: number;
  publishedPosts: number;
  blogLibraryCount: number;
  queueCounts: {
    draft: number;
    pending: number;
    approved: number;
    approvedPendingPublish: number;
    published: number;
    rejected: number;
  };
  signalCount: number;
  lastSignalScanAt: string | null;
};

export type CommEmail = {
  id: string;
  subject: string;
  from: string;
  receivedAt: string;
  category: string;
};

export type CommCall = {
  id: string;
  from: string;
  startedAt: string | null;
  durationSec: number | null;
  status: string | null;
  disconnectionReason: string | null;
  summary: string | null;
  sentiment: string | null;
};

export type CommData = {
  emails: { count: number; unread: number; recent: CommEmail[] };
  receptionist: { live: boolean; agentName: string; recentCalls?: CommCall[] };
  sms: { recentCount: number };
  tasks: { pending: number; completed: number };
  brief?: {
    summary: string | null;
    items: string[];
    statuses: string[];
    generatedAt: string;
    source: string;
  } | null;
};

const REFETCH_MS = 60_000;

export function useMorningBrief() {
  return useQuery({
    queryKey: ["morning-brief"],
    queryFn: () => fetchApi<Envelope<MorningBriefData>>("/morning-brief"),
    refetchInterval: REFETCH_MS,
  });
}

export function useSalesOps() {
  return useQuery({
    queryKey: ["intelligence-sales"],
    queryFn: () => fetchApi<Envelope<SalesData>>("/intelligence/sales"),
    refetchInterval: REFETCH_MS,
  });
}

export function useMarketingOps() {
  return useQuery({
    queryKey: ["intelligence-marketing"],
    queryFn: () => fetchApi<Envelope<MarketingData>>("/intelligence/marketing"),
    refetchInterval: REFETCH_MS,
  });
}

export function useCommIntel() {
  return useQuery({
    queryKey: ["intelligence-communication"],
    queryFn: () => fetchApi<Envelope<CommData>>("/intelligence/communication"),
    refetchInterval: REFETCH_MS,
  });
}
