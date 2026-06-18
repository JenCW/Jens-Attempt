import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, MessageSquare, UserPlus, AlertCircle, Clock3, PencilLine, Hourglass, Info, User, Ban, CheckCircle2, type LucideIcon } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { Card, CardHeader } from "./primitives";

// Messages — one unified feed (email · text · lead). Compact, clickable rows.
// Click a row → the chief-of-staff panel: reply/act here, it sends at the source
// and updates the hub. Each row is tagged with what it needs.

interface CommItem {
  id: string;
  subject: string;
  from: string;
  channel: "email" | "text" | "lead";
  category: string;
  priority: string;
  needsJen: boolean;
  summary: string;
  suggestedAction?: string;
}

interface CommsResp {
  ok: boolean;
  items: CommItem[];
  counts: { needsJen: number; actionNeeded: number; total: number };
}

function ChannelIcon({ channel, className = "" }: { channel: CommItem["channel"]; className?: string }) {
  const Icon = channel === "email" ? Mail : channel === "text" ? MessageSquare : UserPlus;
  return <Icon size={13} strokeWidth={1.75} className={className} />;
}

// Each category gets its own icon (in its color), not just a colored ball, so
// the type is recognizable at a glance. Legend explains what each one means.
const CATEGORY: Record<string, { dot: string; blurb: string; Icon: LucideIcon }> = {
  "Action Needed": { dot: "#FF3B30", blurb: "needs you to do something", Icon: AlertCircle },
  "Awaiting Jen": { dot: "#FFA000", blurb: "waiting on your call", Icon: Clock3 },
  "Reply Drafted": { dot: "#12C8BE", blurb: "a reply is ready to send", Icon: PencilLine },
  "Waiting on Them": { dot: "#7C8AA0", blurb: "ball's in their court", Icon: Hourglass },
  FYI: { dot: "#3B82F6", blurb: "just so you know", Icon: Info },
  Personal: { dot: "#A855F7", blurb: "personal, not business", Icon: User },
  "Junk / Unsubscribe": { dot: "#9CA3AF", blurb: "junk", Icon: Ban },
  Done: { dot: "#22C55E", blurb: "handled", Icon: CheckCircle2 },
};

function shortFrom(from: string): string {
  if (!from) return "—";
  if (from.includes("@")) {
    const [local, domain] = from.split("@");
    const host = (domain || "").split(".")[0];
    return host && host.length > 2 ? host : local;
  }
  return from.split(/[,/]/)[0].trim().slice(0, 22);
}

function gist(s: string, max = 52): string {
  const t = s.split(/\s[—–]\s|\s\(/)[0].trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function MessageDrawer({ m, onClose }: { m: CommItem; onClose: () => void }) {
  const [reply, setReply] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setRunning(true); setResult(null); setError(null);
    try {
      const r = await fetchApi<{ ok: boolean; result?: string; error?: string }>("/mission/act", {
        method: "POST",
        body: JSON.stringify({ kind: "message", title: m.subject, details: `${m.from}\n${m.summary}`, nextStep: m.suggestedAction || "", instruction: reply }),
      });
      if (r.ok) setResult(r.result || "");
      else setError(r.error || "Engine error");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Engine error");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[420px] h-full bg-[#141414] border-l border-white/10 shadow-[-20px_0_60px_rgba(0,0,0,0.5)] flex flex-col"
      >
        <div className="px-5 pt-5 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-[#21B9B2]">Chief of Staff</span>
            <button onClick={onClose} className="text-white/40 hover:text-white text-[18px] leading-none">×</button>
          </div>
          <p className="text-[15px] text-white/95 leading-snug">{m.subject}</p>
          <div className="flex items-center gap-1.5 mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
            <ChannelIcon channel={m.channel} className="text-white/50" />
            <span>{m.from}</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {m.summary && <p className="text-[12px] text-white/70 leading-relaxed">{m.summary}</p>}
          {m.suggestedAction && (
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1.5">Suggested</div>
              <p className="text-[12px] text-[#80F2E8]/80">{m.suggestedAction}</p>
            </div>
          )}
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1.5">Reply</div>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={m.channel === "email" ? "Write your reply — sends from Gmail" : "Write your reply"}
              className="w-full h-28 rounded-lg bg-[#1C1C1A] border border-white/10 px-3 py-2 text-[12px] text-white/90 placeholder:text-white/30 focus:outline-none focus:border-[#21B9B2]/60 resize-none"
            />
            <button
              onClick={send}
              disabled={!reply.trim() || running}
              className="mt-2 w-full rounded-full bg-[#21B9B2] text-[#062621] text-[12px] font-semibold py-2.5 disabled:opacity-40 hover:bg-[#2BE9D9] transition-colors"
            >
              {running ? "Working…" : "Draft with chief of staff →"}
            </button>
            {result && (
              <div className="mt-3 rounded-lg bg-[#1C1C1A] border border-white/10 px-3 py-2.5 text-[12px] text-white/85 leading-relaxed whitespace-pre-wrap">
                {result}
              </div>
            )}
            {error && <p className="mt-2 text-[11px] text-[#F2B8B5]">{error}</p>}
            <p className="text-[10px] text-white/30 mt-1.5 text-center">Drafts it; nothing sends without your tap.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CommFeedCard() {
  const [open, setOpen] = useState<CommItem | null>(null);
  const { data, isLoading } = useQuery<CommsResp>({
    queryKey: ["mission", "comms"],
    queryFn: () => fetchApi("/mission/comms?limit=100"),
  });

  const items = data?.ok ? data.items : [];
  const ordered = [...items].sort((a, b) => Number(b.needsJen) - Number(a.needsJen));
  const needsCount = items.filter((c) => c.needsJen).length;
  // Only the categories actually present today, for the legend.
  const present = [...new Set(items.map((i) => i.category))].filter((c) => CATEGORY[c]);

  return (
    <Card>
      <CardHeader
        title="Messages"
        hint={data?.ok ? `${needsCount} need you · ${items.length} today` : "email · text · lead, in one place"}
        action={{ label: "Open inbox", href: "#comms-inbox" }}
      />
      {present.length > 0 && (
        <div className="px-4 pt-2 flex flex-wrap gap-x-3 gap-y-1">
          {present.map((c) => {
            const Icon = CATEGORY[c].Icon;
            return (
              <span key={c} className="inline-flex items-center gap-1 text-[9px] text-slate-500">
                <Icon size={13} strokeWidth={2.5} style={{ color: CATEGORY[c].dot }} />
                {c} — {CATEGORY[c].blurb}
              </span>
            );
          })}
        </div>
      )}
      {isLoading ? (
        <div className="px-4 py-3 text-[12px] text-slate-500">Loading…</div>
      ) : !data?.ok ? (
        <div className="px-4 py-3 text-[12px] text-slate-500">Couldn't load your messages.</div>
      ) : items.length === 0 ? (
        <div className="px-4 py-3 text-[12px] text-slate-500">No messages today.</div>
      ) : (
        <div className="px-3 py-2 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 max-h-[280px] overflow-y-auto">
          {ordered.map((c) => {
            const cat = CATEGORY[c.category];
            const CatIcon = cat?.Icon;
            return (
              <button
                key={c.id}
                onClick={() => setOpen(c)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md text-left hover:bg-slate-50 transition-colors"
              >
                {CatIcon && <CatIcon size={15} strokeWidth={2.5} className="shrink-0" style={{ color: cat.dot }} aria-label={c.category} />}
                <ChannelIcon channel={c.channel} className="shrink-0 text-slate-400" />
                <span className="text-[11px] text-slate-500 shrink-0 max-w-[72px] truncate">{shortFrom(c.from)}</span>
                <span className="text-[11px] text-slate-800 min-w-0 truncate">{gist(c.subject)}</span>
              </button>
            );
          })}
        </div>
      )}
      {open && <MessageDrawer m={open} onClose={() => setOpen(null)} />}
    </Card>
  );
}
