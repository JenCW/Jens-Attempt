import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Check, X, Loader2 } from "lucide-react";

type Lookup = {
  ok: true;
  trade_name: string;
  project_name: string;
  message: string;
  already_responded: boolean;
  response: "got_it" | "cant_do_it" | null;
};

export default function TradeConfirm() {
  const { token } = useParams();
  const [data, setData] = useState<Lookup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<"got_it" | "cant_do_it" | null>(null);
  const [done, setDone] = useState<"got_it" | "cant_do_it" | null>(null);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch(`/public/t/${encodeURIComponent(token)}`);
        if (!res.ok) {
          const j = await res.json().catch(() => ({ error: `${res.status}` }));
          throw new Error(j.error || "Link not found");
        }
        const json = (await res.json()) as Lookup;
        setData(json);
        if (json.already_responded) setDone(json.response);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [token]);

  async function respond(response: "got_it" | "cant_do_it") {
    if (!token) return;
    setSubmitting(response);
    setError(null);
    try {
      const res = await fetch(`/public/t/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: `${res.status}` }));
        throw new Error(j.error || "Couldn't save your response");
      }
      setDone(response);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(null);
    }
  }

  if (error && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center bg-cream">
        <div>
          <p className="text-xl mb-2 font-display">Link expired</p>
          <p className="text-sm text-ink/60 max-w-xs mx-auto">
            {error}. Ask your super to send a new one.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <Loader2 className="w-6 h-6 animate-spin text-ink/50" />
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-cream">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 ${
            done === "got_it" ? "bg-emerald-500" : "bg-amber-500"
          } text-white`}
        >
          {done === "got_it" ? <Check className="w-8 h-8" /> : <X className="w-8 h-8" />}
        </div>
        <h1 className="text-3xl font-display mb-2">
          {done === "got_it" ? "Got it" : "Thanks for letting us know"}
        </h1>
        <p className="text-sm text-ink/60 max-w-xs">
          {done === "got_it"
            ? "We let the super know. You can close this page."
            : "The super has been notified. They'll be in touch."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-6 py-12 safe-top safe-bottom">
      <div className="max-w-md mx-auto">
        <p className="text-[11px] tracking-[0.25em] uppercase text-ink/50 mb-3">
          FieldFlow · {data.project_name}
        </p>
        <h1 className="text-3xl font-display mb-6">Hi {data.trade_name},</h1>

        <div className="bg-white rounded-2xl p-5 border border-ink/10 shadow-sm mb-8">
          <p className="text-base leading-relaxed whitespace-pre-wrap">{data.message}</p>
        </div>

        {error ? <p className="text-sm text-red-600 mb-4">{error}</p> : null}

        <div className="space-y-3">
          <button
            onClick={() => respond("got_it")}
            disabled={!!submitting}
            className="w-full py-5 bg-emerald-500 text-white rounded-full text-base font-medium disabled:opacity-50 active:scale-[0.99]"
          >
            {submitting === "got_it" ? "Saving…" : "Got it ✓"}
          </button>
          <button
            onClick={() => respond("cant_do_it")}
            disabled={!!submitting}
            className="w-full py-5 bg-white text-ink border border-ink/20 rounded-full text-base font-medium disabled:opacity-50 active:scale-[0.99]"
          >
            {submitting === "cant_do_it" ? "Saving…" : "Can't do it"}
          </button>
        </div>

        <p className="text-xs text-ink/40 mt-8 text-center">
          This link is one-time use.
        </p>
      </div>
    </div>
  );
}
