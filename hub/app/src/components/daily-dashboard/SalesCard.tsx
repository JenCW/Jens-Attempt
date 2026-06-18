import { useSalesOps, type SalesLead } from "@/hooks/useDashboardData";
import { Card } from "./primitives";

const DAY_MS = 24 * 60 * 60 * 1000;

function ageDays(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / DAY_MS;
}

type Counts = {
  needsResponse: number;
  overdueFollowUp: number;
  staleConversation: number;
  callbacksToday: number | null;
  dealsStalled: number;
  proposalsPending: number;
  contractsUnsigned: number;
  invoicesUnpaid: number | null;
  outboundDue: number | null;
  networking: number | null;
  referralAsks: number | null;
  reactivation: number;
  onboarding: number | null;
  renewals: number | null;
  checkIns: number | null;
  churnRisk: number | null;
};

function computeCounts(leads: SalesLead[] | undefined): Counts | null {
  if (!leads) return null;
  return {
    needsResponse: leads.filter((l) => !l.replyStatus && l.status === "New").length,
    overdueFollowUp: leads.filter((l) => !l.replyStatus && ageDays(l.createdAt) > 7).length,
    staleConversation: leads.filter((l) => l.stage === "Prospected" && ageDays(l.createdAt) > 14).length,
    callbacksToday: null,
    dealsStalled: leads.filter((l) => l.handoffStatus === "stalled" || (l.meetingBooked && !l.proposalStatus)).length,
    proposalsPending: leads.filter((l) => l.proposalStatus === "pending").length,
    contractsUnsigned: leads.filter((l) => l.proposalStatus === "sent").length,
    invoicesUnpaid: null,
    outboundDue: null,
    networking: null,
    referralAsks: null,
    reactivation: leads.filter((l) => l.status === "Ghosted" || l.handoffStatus === "lost").length,
    onboarding: null,
    renewals: null,
    checkIns: null,
    churnRisk: null,
  };
}

type Item = { label: string; key: keyof Counts };

const sections: { title: string; items: Item[] }[] = [
  {
    title: "Leads waiting on you",
    items: [
      { label: "new leads to answer", key: "needsResponse" },
      { label: "leads gone quiet (7+ days)", key: "overdueFollowUp" },
      { label: "conversations gone cold", key: "staleConversation" },
      { label: "callbacks due today", key: "callbacksToday" },
    ],
  },
  {
    title: "Deals in progress",
    items: [
      { label: "deals stuck", key: "dealsStalled" },
      { label: "proposals to send", key: "proposalsPending" },
      { label: "contracts not signed yet", key: "contractsUnsigned" },
      { label: "invoices unpaid", key: "invoicesUnpaid" },
    ],
  },
  {
    title: "Outreach to do",
    items: [
      { label: "outreach sequences due", key: "outboundDue" },
      { label: "networking to do", key: "networking" },
      { label: "referrals to ask for", key: "referralAsks" },
      { label: "lost leads worth another try", key: "reactivation" },
    ],
  },
  {
    title: "Current clients",
    items: [
      { label: "onboarding steps", key: "onboarding" },
      { label: "renewals coming up", key: "renewals" },
      { label: "check-ins due", key: "checkIns" },
      { label: "clients at risk of leaving", key: "churnRisk" },
    ],
  },
];

export default function SalesCard() {
  const { data } = useSalesOps();
  const counts = computeCounts(data?.data.leads);

  return (
    <Card>
      <div
        className="border-b border-slate-100"
        style={{ padding: "0.875rem" }}
      >
        <h3
          className="font-semibold tracking-tight text-slate-900"
          style={{ fontSize: "0.8125rem" }}
        >
          Sales — what needs attention
        </h3>
        <p
          className="text-slate-600 mt-0.5"
          style={{ fontSize: "0.6875rem" }}
        >
          Where deals are getting stuck
        </p>
      </div>
      <div
        className="grid grid-cols-1 md:grid-cols-2"
        style={{ padding: "0.875rem", gap: "0.875rem" }}
      >
        {sections.map((s) => {
          // Only show metrics we actually track — hide the not-yet-wired ones
          // instead of rendering a wall of dashes.
          const liveItems = s.items.filter((item) => {
            const raw = counts?.[item.key];
            return raw !== null && raw !== undefined;
          });
          if (liveItems.length === 0) return null;
          return (
            <div key={s.title}>
              <h4
                className="font-semibold tracking-tight text-slate-900"
                style={{ fontSize: "0.75rem" }}
              >
                {s.title}
              </h4>
              <ul className="mt-2 space-y-1">
                {liveItems.map((item) => (
                  <li
                    key={item.label}
                    className="text-slate-800"
                    style={{ fontSize: "0.75rem" }}
                  >
                    {item.label} · <span className="font-semibold tabular-nums">{counts?.[item.key]}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
