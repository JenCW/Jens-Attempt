import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface ClientListItem {
  client_id: string;
  display_name?: string;
  name?: string;
  status?: string;
  stage?: string;
  created_at?: string;
}

interface ClientListResponse {
  ok: boolean;
  clients?: ClientListItem[];
}

export default function Onboarding() {
  const { data, isLoading, isError } = useQuery<ClientListResponse>({
    queryKey: ["intake", "clients"],
    queryFn: () => fetchApi("/intake/clients"),
  });

  const clients = data?.clients ?? [];

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-brand-teal font-semibold">
          Section 6 · Clients · Onboarding
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-1">Onboarding</h1>
        <p className="text-sm text-slate-600 mt-1">
          Every client in <code className="font-mono text-xs">clients/</code> · current onboarding stage ·
          next required step. Pulls from <code className="font-mono text-xs">/intake/clients</code>.
        </p>
      </div>

      {isLoading && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500">
          Loading client list…
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          Could not load <code>/intake/clients</code>. Check hub-api.
        </div>
      )}

      {!isLoading && !isError && clients.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500">
          No clients in <code className="font-mono text-xs">clients/</code> yet. New installs land here.
        </div>
      )}

      {clients.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-100 bg-slate-50/60">
                <th className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 font-semibold py-2 px-5">
                  Client
                </th>
                <th className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 font-semibold py-2">
                  Slug
                </th>
                <th className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 font-semibold py-2">
                  Stage
                </th>
                <th className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 font-semibold py-2 pr-5 text-right">
                  Started
                </th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr
                  key={c.client_id}
                  className="border-t border-slate-100 hover:bg-brand-teal/[0.04] transition-colors"
                >
                  <td className="py-3 px-5 font-semibold tracking-tight text-slate-900">
                    {c.display_name || c.name || c.client_id}
                  </td>
                  <td className="py-3 font-mono text-xs text-slate-600">{c.client_id}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center font-mono text-[10px] uppercase tracking-mono font-semibold px-2 py-0.5 rounded-full border bg-white text-slate-700 border-slate-300">
                      {c.stage || c.status || "onboarding"}
                    </span>
                  </td>
                  <td className="py-3 pr-5 text-right font-mono text-xs text-slate-500 tabular-nums">
                    {c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-xs text-slate-600">
        Need to send a new builder the questionnaire?{" "}
        <a className="text-brand-teal font-medium hover:underline" href="#questionnaire">
          Open Questionnaire →
        </a>
      </div>
    </div>
  );
}
