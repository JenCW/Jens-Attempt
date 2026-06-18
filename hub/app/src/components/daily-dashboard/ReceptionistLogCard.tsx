import { useCommIntel, type CommCall } from "@/hooks/useDashboardData";
import { Card, CardHeader, ageLabel } from "./primitives";

function durationLabel(sec: number | null): string {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

const sentimentDot: Record<string, string> = {
  positive: "bg-emerald-500",
  neutral: "bg-slate-400",
  negative: "bg-rose-500",
};

export default function ReceptionistLogCard() {
  const { data, isLoading } = useCommIntel();
  const calls: CommCall[] = data?.data.receptionist.recentCalls ?? [];
  const live = data?.data.receptionist.live ?? false;

  return (
    <Card>
      <CardHeader
        title="Receptionist calls"
        eyebrow={live ? "live" : "offline"}
        hint={isLoading ? "loading" : `${calls.length} recent`}
        source={{ label: "Retell", href: "https://app.retellai.com/dashboard" }}
      />
      {calls.length === 0 ? (
        <div className="px-4 py-4 text-[12px] text-slate-600">
          {isLoading ? "Loading calls…" : "No calls in Retell yet. Real calls only, no samples."}
        </div>
      ) : (
        <ul>
          {calls.map((c) => (
            <li key={c.id} className="border-t border-slate-100 px-4 py-2">
              <div className="flex items-baseline gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 self-center ${
                    sentimentDot[(c.sentiment || "").toLowerCase()] || "bg-slate-300"
                  }`}
                />
                <span className="font-mono text-[12px] font-medium text-slate-900">{c.from}</span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  {durationLabel(c.durationSec)}
                </span>
                {c.status && <span className="text-[10px] text-slate-500">{c.status}</span>}
                <span className="ml-auto font-mono text-[10px] tabular-nums text-slate-500 shrink-0">
                  {ageLabel(c.startedAt)}
                </span>
              </div>
              {c.summary && (
                <div className="text-[12px] text-slate-600 leading-snug mt-0.5 line-clamp-2 pl-3.5">
                  {c.summary}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
