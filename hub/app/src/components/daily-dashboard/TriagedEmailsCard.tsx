import { useCommIntel, type CommEmail } from "@/hooks/useDashboardData";
import { Card, CardHeader, L, ageLabel } from "./primitives";

type Tag = "needs-action" | "needs-attention" | "fyi" | "paid";

const tagInk: Record<Tag, string> = {
  "needs-action": "text-rose-700 bg-rose-50 border-rose-300",
  "needs-attention": "text-amber-800 bg-amber-50 border-amber-300",
  fyi: "text-slate-600 bg-slate-50 border-slate-300",
  paid: "text-emerald-700 bg-emerald-50 border-emerald-300",
};

const tagLabel: Record<Tag, string> = {
  "needs-action": "ACT",
  "needs-attention": "REVIEW",
  fyi: "FYI",
  paid: "PAID",
};

function normalizeTag(category: string): Tag {
  const c = category.toLowerCase();
  if (c.includes("urgent") || c.includes("action")) return "needs-action";
  if (c.includes("attention")) return "needs-attention";
  if (c.includes("paid") || c.includes("invoice")) return "paid";
  return "fyi";
}

export default function TriagedEmailsCard() {
  const { data, isLoading, error } = useCommIntel();
  const emails: CommEmail[] = data?.data.emails.recent ?? [];
  const fromCowork = Boolean(data?.data.brief);

  return (
    <Card>
      <CardHeader
        eyebrow="Inbox · pre-triaged"
        title="Recent emails"
        hint={
          isLoading
            ? "loading"
            : error
              ? "load failed"
              : `${data?.data.emails.unread ?? 0} unread · ${data?.data.emails.count ?? 0} total`
        }
        source={
          fromCowork
            ? { label: "Cowork · comms agent", href: "https://mail.google.com/" }
            : { label: "Outlook · hub-api", href: "https://outlook.office.com/mail/" }
        }
        action={{ label: "Open inbox", href: "#comms-inbox" }}
      />
      {emails.length === 0 ? (
        <div className="px-5 py-6 text-sm text-slate-600">
          {isLoading ? "Loading emails…" : "Inbox clear."}
        </div>
      ) : (
        <ul>
          {emails.map((e) => {
            const tag = normalizeTag(e.category);
            return (
              <li
                key={e.id}
                className="border-t border-slate-100 px-5 py-3 hover:bg-brand-teal/[0.04] transition-colors flex items-start gap-3"
              >
                <span
                  className={`shrink-0 inline-flex items-center justify-center font-mono text-[9px] uppercase tracking-mono font-bold px-1.5 py-0.5 rounded border ${tagInk[tag]} mt-0.5 leading-none`}
                >
                  {tagLabel[tag]}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <L
                      href={`mailto:${e.from}`}
                      external
                      className="text-sm font-semibold tracking-tight text-slate-900 truncate"
                    >
                      {e.from}
                    </L>
                    <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0">
                      {ageLabel(e.receivedAt)}
                    </span>
                  </div>
                  <div className="text-sm text-slate-900 font-medium leading-snug">{e.subject}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
