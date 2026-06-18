import { useMarketingOps } from "@/hooks/useDashboardData";
import { Card } from "./primitives";

type Item = { label: string; getCount: (m: MarketingCounts | null) => number | null };

type MarketingCounts = {
  draft: number;
  pending: number;
  approved: number;
  approvedPendingPublish: number;
  published: number;
  rejected: number;
  errorRuns: number;
};

const sections: { title: string; items: Item[] }[] = [
  {
    title: "1. Content Approval Queue",
    items: [
      { label: "posts awaiting approval", getCount: (m) => m?.pending ?? null },
      { label: "assets awaiting review", getCount: () => null },
      { label: "videos awaiting captions", getCount: () => null },
      { label: "emails awaiting signoff", getCount: () => null },
    ],
  },
  {
    title: "2. Publishing Operations",
    items: [
      { label: "scheduled posts today", getCount: (m) => m?.approvedPendingPublish ?? null },
      { label: "failed automations", getCount: (m) => m?.errorRuns ?? null },
      { label: "missing creatives", getCount: () => null },
      { label: "campaign launch tasks", getCount: () => null },
    ],
  },
  {
    title: "3. Engagement Tasks",
    items: [
      { label: "comments needing reply", getCount: () => null },
      { label: "DMs needing response", getCount: () => null },
      { label: "community engagement tasks", getCount: () => null },
      { label: "partnership outreach pending", getCount: () => null },
    ],
  },
  {
    title: "4. Content Pipeline Health",
    items: [
      { label: "days until pipeline empty", getCount: () => null },
      { label: "missing content categories", getCount: () => null },
      { label: "repurposing opportunities", getCount: () => null },
      { label: "stalled drafts", getCount: (m) => m?.draft ?? null },
    ],
  },
];

export default function MarketingCard() {
  const { data } = useMarketingOps();
  const counts: MarketingCounts | null = data
    ? {
        ...data.data.queueCounts,
        errorRuns: data.data.workflowRuns.errorRuns,
      }
    : null;

  return (
    <Card>
      <div
        className="border-b border-slate-100"
        style={{ padding: "0.875rem" }}
      >
        <h3
          className="font-semibold tracking-tight text-slate-900 uppercase"
          style={{ fontSize: "0.8125rem" }}
        >
          MARKETING CARD
        </h3>
        <p
          className="text-slate-600 mt-0.5"
          style={{ fontSize: "0.6875rem" }}
        >
          (Agent-maintained operational tasks)
        </p>
      </div>
      <div
        className="grid grid-cols-1 md:grid-cols-2"
        style={{ padding: "0.875rem", gap: "0.875rem" }}
      >
        {sections.map((s) => (
          <div key={s.title}>
            <h4
              className="font-semibold tracking-tight text-slate-900"
              style={{ fontSize: "0.75rem" }}
            >
              {s.title}
            </h4>
            <ul className="mt-2 space-y-1">
              {s.items.map((item) => {
                const count = item.getCount(counts);
                const display = count === null ? "—" : count;
                return (
                  <li
                    key={item.label}
                    className="text-slate-800"
                    style={{ fontSize: "0.75rem" }}
                  >
                    {item.label} · <span className="font-semibold tabular-nums">{display}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
