import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Play, ArrowUpRight } from "lucide-react";
import { fetchApi } from "@/lib/api";

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: "easeOut" } },
};

interface Automation {
  id?: string;
  name: string;
  description?: string;
  params?: Record<string, unknown>;
  source?: "mcp" | "n8n" | string;
  kind?: "mcp_automation" | "n8n_workflow" | string;
  active?: boolean;
  channels?: string[];
  editorUrl?: string;
}

export function Automations() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "mcp" | "n8n" | "email" | "sms" | "portal">("all");
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["automations"],
    queryFn: () =>
      fetchApi<{ automations: Automation[]; errors?: { mcp?: string | null; n8n?: string | null } }>(
        "/automations"
      ),
    select: (d) => d,
  });

  const runMutation = useMutation({
    mutationFn: ({ automation, kind }: { automation: string; kind?: string }) =>
      fetchApi<{ ok: boolean }>("/automations/run", {
        method: "POST",
        body: JSON.stringify({ automation, kind, params: {} }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });

  const automations = data?.automations ?? [];
  const normalizedSearch = search.toLowerCase().trim();
  const filtered = automations.filter((a) => {
    const matchesText =
      !normalizedSearch ||
      a.name.toLowerCase().includes(normalizedSearch) ||
      (a.description || "").toLowerCase().includes(normalizedSearch);
    if (!matchesText) return false;
    if (filter === "all") return true;
    if (filter === "mcp" || filter === "n8n") return a.source === filter;
    return (a.channels || []).includes(filter);
  });

  if (isLoading) {
    return <div className="text-sm text-[color:var(--muted)]">Loading automations...</div>;
  }

  if (error) {
    return (
      <div className="rounded-md border border-dashed border-[color:var(--line)] bg-white/75 p-4 text-sm text-[color:var(--muted)]">
        Could not load automations right now.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted)]" />
        <input
          type="text"
          placeholder="Search automations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-[color:var(--line)] bg-white/85 py-2 pl-9 pr-3 text-sm text-[color:var(--ink)] placeholder:text-[color:var(--muted)] focus:border-[color:var(--accent)] focus:outline-none focus:ring-1 focus:ring-[color:var(--accent)]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["all", "All"],
          ["mcp", "MCP"],
          ["n8n", "n8n"],
          ["email", "Email"],
          ["sms", "SMS"],
          ["portal", "Portal"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value as typeof filter)}
            className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.08em] ${
              filter === value
                ? "border-[color:var(--accent)] bg-[#f3ead6] text-[color:var(--ink)]"
                : "border-[color:var(--line)] bg-white/80 text-[color:var(--muted)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {data?.errors?.mcp || data?.errors?.n8n ? (
        <div className="rounded-md border border-dashed border-[color:var(--line)] bg-white/70 p-3 text-xs text-[color:var(--muted)]">
          {data?.errors?.mcp ? <p>MCP: {data.errors.mcp}</p> : null}
          {data?.errors?.n8n ? <p>n8n: {data.errors.n8n}</p> : null}
        </div>
      ) : null}

      <motion.ul className="max-h-64 space-y-2 overflow-y-auto" variants={listVariants} initial="hidden" animate="show">
        {filtered.length === 0 ? (
          <li className="py-4 text-center text-sm text-[color:var(--muted)]">No automations found.</li>
        ) : (
          filtered.map((a) => (
            <motion.li
              key={a.id || a.name}
              variants={itemVariants}
              className="flex items-center justify-between gap-3 rounded-md border border-[color:var(--line)] bg-white/75 px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[color:var(--ink-soft)]">{a.name}</p>
                {a.description && (
                  <p className="truncate text-xs text-[color:var(--muted)]">{a.description}</p>
                )}
                <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-[color:var(--muted)]">
                  {a.source || "unknown"} {a.active === true ? "· active" : a.active === false ? "· inactive" : ""}
                </p>
              </div>
              {a.kind === "n8n_workflow" && a.editorUrl ? (
                <a
                  href={a.editorUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded-md border border-[color:var(--line)] bg-[#f7f2e8] px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[color:var(--ink)] transition-colors hover:bg-[#f0e7d4]"
                >
                  <ArrowUpRight className="h-3 w-3" />
                  Open
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => runMutation.mutate({ automation: a.name, kind: a.kind })}
                  disabled={runMutation.isPending}
                  className="flex items-center gap-1 rounded-md border border-[color:var(--line)] bg-[#f7f2e8] px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[color:var(--ink)] transition-colors hover:bg-[#f0e7d4] disabled:opacity-50"
                >
                  <Play className="h-3 w-3" />
                  Run
                </button>
              )}
            </motion.li>
          ))
        )}
      </motion.ul>
    </div>
  );
}
