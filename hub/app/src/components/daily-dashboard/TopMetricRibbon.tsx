import { useQuery } from "@tanstack/react-query";
import { useMorningBrief, useSalesOps, useCommIntel } from "@/hooks/useDashboardData";
import { fetchApi } from "@/lib/api";
import { L } from "./primitives";

// Live to-do counts from the same source the Tasks page reads, so the ribbon
// and the Tasks page never show two different numbers.
interface MissionTasksResp {
  ok: boolean;
  counts: { overdue: number; today: number; upcoming: number; total: number };
}

type Tone = "urgent" | "warn" | "ok";

type Cell = {
  label: string;
  value: string;
  detail: string;
  tone: Tone;
  href: string;
};

const valueTone: Record<Tone, string> = {
  urgent: "text-rose-700",
  warn: "text-amber-700",
  ok: "text-slate-900",
};

const dotTone: Record<Tone, string> = {
  urgent: "bg-rose-500",
  warn: "bg-amber-500",
  ok: "bg-emerald-500",
};

const DAY_MS = 24 * 60 * 60 * 1000;

export default function TopMetricRibbon() {
  const morning = useMorningBrief();
  const sales = useSalesOps();
  const comm = useCommIntel();
  const tasks = useQuery<MissionTasksResp>({
    queryKey: ["mission", "tasks"],
    queryFn: () => fetchApi("/mission/tasks"),
  });

  const leads = sales.data?.data.leads ?? [];
  const awaitingApproval = sales.data?.data.approvalQueueCount ?? null;
  const pendingTasks = tasks.data?.ok ? tasks.data.counts.total : undefined;
  const overdueTasks = tasks.data?.ok ? tasks.data.counts.overdue : 0;
  const inboxUnread = comm.data?.data.emails.unread;
  const inboxCount = comm.data?.data.emails.count;
  const overnight = morning.data?.data.overnightRuns;

  const urgentFollowUps = leads.filter((l) => {
    if (l.replyStatus) return false;
    if (!l.createdAt) return false;
    return (Date.now() - new Date(l.createdAt).getTime()) / DAY_MS > 2;
  }).length;

  const cells: Cell[] = [
    {
      label: "Drafts to approve",
      value: awaitingApproval == null ? "—" : String(awaitingApproval),
      detail: awaitingApproval == null ? "loading" : awaitingApproval ? "your OK sends them" : "nothing waiting",
      tone: awaitingApproval ? "urgent" : "ok",
      href: "#sales-queue",
    },
    {
      label: "Leads gone quiet",
      value: String(urgentFollowUps),
      detail: urgentFollowUps ? "no reply in 2+ days" : "all current",
      tone: urgentFollowUps > 0 ? "warn" : "ok",
      href: "#sales-pipeline",
    },
    {
      label: "To-dos",
      value: pendingTasks === undefined ? "—" : String(pendingTasks),
      detail: pendingTasks === undefined ? "loading" : overdueTasks ? `${overdueTasks} past due` : "none past due",
      tone: overdueTasks > 0 ? "warn" : "ok",
      href: "#tasks",
    },
    {
      label: "Unread email",
      value: inboxUnread === undefined ? "—" : String(inboxUnread),
      detail: inboxCount === undefined ? "loading" : `${inboxCount} already sorted`,
      tone: (inboxUnread ?? 0) > 0 ? "warn" : "ok",
      href: "#comms-inbox",
    },
    {
      label: "Automations",
      value: overnight ? String(overnight.error) : "—",
      detail: overnight ? (overnight.error ? "broke last night" : "all ran fine") : "loading",
      tone: (overnight?.error ?? 0) > 0 ? "urgent" : "ok",
      href: "#agents",
    },
  ];

  return (
    <section
      className="rounded-md border border-slate-200 bg-white grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-x divide-slate-200"
      aria-label="Today's signal strip"
    >
      {cells.map((m) => (
        <L key={m.label} href={m.href} className="block px-4 py-2.5 hover:!no-underline hover:bg-slate-50">
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotTone[m.tone]}`} />
            <span className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 truncate">
              {m.label}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className={`text-lg font-semibold tracking-tight tabular-nums leading-none ${valueTone[m.tone]}`}>
              {m.value}
            </span>
            <span className="text-[11px] text-slate-500 leading-tight truncate">{m.detail}</span>
          </div>
        </L>
      ))}
    </section>
  );
}
