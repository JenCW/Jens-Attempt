import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Clock } from "lucide-react";
import { api } from "../lib/api";
import TopBar from "../components/TopBar";
import type { Project } from "../lib/types";

type ProjectsResp = { ok: boolean; projects: Project[] };

export default function SuperDashboard() {
  const nav = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects"],
    queryFn: () => api.get<ProjectsResp>("/api/projects"),
  });

  return (
    <div className="min-h-screen bg-cream">
      <TopBar title="Your projects" onAlerts={() => nav("/super/alerts")} />

      <div className="px-4 py-6 max-w-xl mx-auto">
        {isLoading ? (
          <p className="text-ink/50 text-sm">Loading…</p>
        ) : error ? (
          <p className="text-red-600 text-sm">{(error as Error).message}</p>
        ) : (
          <div className="space-y-3">
            {data?.projects?.length ? (
              data.projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => nav(`/super/new-note/${p.id}`)}
                  className="w-full text-left bg-white rounded-2xl p-5 shadow-sm hover:shadow-lift transition border border-ink/5 active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-display">{p.name}</h2>
                    <Clock className="w-4 h-4 text-ink/30" />
                  </div>
                  {p.address ? <p className="text-xs text-ink/50 mb-3">{p.address}</p> : null}
                  <p className="text-sm text-ink/70 line-clamp-2">
                    {p.current_status_text || "No current status yet."}
                  </p>
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nav(`/super/dispatches/${p.id}`);
                      }}
                      className="text-xs text-ink/60 underline decoration-dotted"
                    >
                      Dispatch history
                    </button>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-ink/50 text-sm">No projects yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Floating new-note button */}
      <button
        onClick={() => nav("/super/new-note")}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-turquoise text-white shadow-lift flex items-center justify-center active:scale-95 transition safe-bottom"
        aria-label="New note"
      >
        <Plus className="w-7 h-7" />
      </button>
    </div>
  );
}
