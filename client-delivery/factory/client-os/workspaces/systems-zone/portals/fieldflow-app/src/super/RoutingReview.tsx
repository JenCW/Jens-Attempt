import { useMemo, useState } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import TopBar from "../components/TopBar";
import type { DraftResponse, Photo, Urgency } from "../lib/types";

type Props = {
  draft: DraftResponse;
  photos: Photo[];
  projectId: string;
  onBack: () => void;
  onSent: () => void;
};

export default function RoutingReview({ draft, photos, onBack, onSent }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set(draft.routing.suggested_trade_ids));
  const [message, setMessage] = useState(draft.note.cleaned_text || draft.note.raw_text);
  const [urgency, setUrgency] = useState<Urgency>(draft.routing.urgency);
  const [homeownerVisible, setHomeownerVisible] = useState(draft.note.homeowner_visible);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const send = useMutation({
    mutationFn: async () => {
      // First persist any message / visibility edits on the note itself by updating
      // the note via draft flow isn't supported; instead we trust that send uses
      // cleaned_text on the note already. But if super edited message, we include
      // it in send payload so backend can override.
      return api.post<{ ok: boolean; dispatch: { id: string } }>(
        "/api/dispatches/send",
        {
          note_id: draft.note.id,
          trade_ids: Array.from(selected),
          urgency,
          homeowner_visible: homeownerVisible,
          override_message: message !== (draft.note.cleaned_text || draft.note.raw_text) ? message : undefined,
          idempotency_key: idempotencyKey,
        }
      );
    },
    onSuccess: onSent,
  });

  const canSend = selected.size > 0 && !send.isPending;

  const tradesById = useMemo(() => {
    const m = new Map(draft.trades.map((t) => [t.id, t]));
    return m;
  }, [draft.trades]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-cream">
      <TopBar title="Review & send" rightSlot={
        <button onClick={onBack} className="text-sm text-ink/60 px-3">Edit</button>
      } />

      <div className="px-4 py-5 max-w-xl mx-auto space-y-6 pb-36">
        {draft.routing.fallback_used ? (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <strong className="font-medium">AI backup plan triggered.</strong>
              <p className="mt-1 text-amber-800">
                {draft.routing.reason || "All trades pre-selected — you pick."}
              </p>
            </div>
          </div>
        ) : null}

        {/* Photos */}
        {photos.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto">
            {photos.map((p) => (
              <img
                key={p.id}
                src={p.thumbnail_url}
                className="w-24 h-24 object-cover rounded-xl shrink-0"
                alt=""
              />
            ))}
          </div>
        ) : null}

        {/* Trades */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-3">
            Send to ({selected.size})
          </label>
          <div className="bg-white rounded-2xl border border-ink/5 divide-y divide-ink/5 overflow-hidden">
            {draft.trades.map((t) => {
              const isOn = selected.has(t.id);
              const isSuggested = draft.routing.suggested_trade_ids.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-ink/5"
                >
                  <span
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${
                      isOn ? "bg-ink border-ink" : "border-ink/25"
                    }`}
                  >
                    {isOn ? <Check className="w-4 h-4 text-cream" /> : null}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm">{t.name}</span>
                    <span className="block text-xs text-ink/50">
                      {t.trade_category || ""}{t.contact_name ? ` — ${t.contact_name}` : ""}
                    </span>
                  </span>
                  {isSuggested ? (
                    <span className="text-[10px] tracking-wider uppercase text-turquoise">AI</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-2">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            className="w-full bg-white border border-ink/15 rounded-xl px-4 py-3 text-base"
          />
        </div>

        {/* Urgency */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-2">Urgency</label>
          <div className="grid grid-cols-3 gap-2">
            {(["today", "this_week", "fyi"] as const).map((u) => (
              <button
                key={u}
                onClick={() => setUrgency(u)}
                className={`py-3 rounded-xl text-sm border transition ${
                  urgency === u
                    ? "bg-ink text-cream border-ink"
                    : "bg-white text-ink border-ink/15"
                }`}
              >
                {u === "today" ? "Today" : u === "this_week" ? "This week" : "FYI"}
              </button>
            ))}
          </div>
        </div>

        {/* Homeowner visible */}
        <label className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-ink/5 cursor-pointer">
          <input
            type="checkbox"
            checked={homeownerVisible}
            onChange={(e) => setHomeownerVisible(e.target.checked)}
            className="w-5 h-5 accent-ink"
          />
          <span className="text-sm">
            Show this on the homeowner's page
            <span className="block text-xs text-ink/50 mt-0.5">
              Photos + cleaned message appear on their dashboard.
            </span>
          </span>
        </label>

        {send.isError ? (
          <p className="text-sm text-red-600">{(send.error as Error).message}</p>
        ) : null}

        {/* Preview trades list */}
        <div className="text-xs text-ink/50">
          Sending SMS + email to:{" "}
          {Array.from(selected)
            .map((id) => tradesById.get(id)?.name)
            .filter(Boolean)
            .join(", ") || "—"}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-cream/95 backdrop-blur border-t border-ink/10 px-4 py-3 safe-bottom">
        <button
          onClick={() => send.mutate()}
          disabled={!canSend}
          className="w-full py-4 bg-turquoise text-white rounded-full text-sm tracking-wide disabled:opacity-50 active:scale-[0.99] transition shadow-lift"
        >
          {send.isPending ? "Sending…" : `Send to ${selected.size} trade${selected.size === 1 ? "" : "s"}`}
        </button>
      </div>
    </div>
  );
}
