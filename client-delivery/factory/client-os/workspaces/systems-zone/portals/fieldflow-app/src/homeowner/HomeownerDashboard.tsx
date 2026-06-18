import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { api } from "../lib/api";
import { logout } from "../lib/auth";
import PhotoFeed from "./PhotoFeed";
import type { HomeownerView } from "../lib/types";

export default function HomeownerDashboard() {
  const { projectId } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["homeowner-view", projectId],
    queryFn: () => api.get<HomeownerView>(`/api/homeowner/projects/${projectId}`),
    enabled: !!projectId,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-ink/50">Loading your project…</div>;
  }
  if (error || !data?.project) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center">
        <div>
          <p className="text-red-600 mb-4">{(error as Error)?.message || "Project not found"}</p>
          <button onClick={logout} className="text-sm underline">Sign out</button>
        </div>
      </div>
    );
  }

  const { project, photos, updates } = data;
  const accent = project.brand_color || "#21B9B2";

  return (
    <div className="min-h-screen bg-cream pb-24">
      {/* Header */}
      <header
        className="safe-top px-6 pt-8 pb-10 text-cream"
        style={{ backgroundColor: "#1C1C1A" }}
      >
        <div className="max-w-xl mx-auto">
          <p className="text-[11px] tracking-[0.25em] uppercase opacity-60 mb-2">
            {project.builder_name}
          </p>
          <h1 className="text-4xl mb-1 font-display">{project.name}</h1>
          {project.address ? <p className="text-sm opacity-70">{project.address}</p> : null}
        </div>
      </header>

      {/* Status line */}
      {project.current_status_text ? (
        <div className="max-w-xl mx-auto px-6 -mt-5">
          <div
            className="rounded-2xl p-5 shadow-lift"
            style={{ backgroundColor: accent }}
          >
            <p className="text-[11px] tracking-[0.2em] uppercase text-cream/80 mb-2">Right now</p>
            <p className="text-cream text-lg leading-snug">{project.current_status_text}</p>
          </div>
        </div>
      ) : null}

      {/* Recent updates */}
      <section className="max-w-xl mx-auto px-6 mt-10">
        <h2 className="text-2xl mb-4">Recent updates</h2>
        {updates.length > 0 ? (
          <div className="space-y-3">
            {updates.slice(0, 6).map((u) => (
              <div key={u.id} className="bg-white rounded-2xl p-4 border border-ink/5">
                <p className="text-xs text-ink/50 mb-2">
                  {formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                </p>
                <p className="text-sm leading-relaxed">{u.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-ink/50 text-sm">No updates yet.</p>
        )}
      </section>

      {/* Photos */}
      <section className="max-w-xl mx-auto px-6 mt-10">
        <h2 className="text-2xl mb-4">Photos</h2>
        <PhotoFeed photos={photos} />
      </section>

      <footer className="max-w-xl mx-auto px-6 mt-12 text-center">
        <button onClick={logout} className="text-xs text-ink/50 underline decoration-dotted">
          Sign out
        </button>
      </footer>
    </div>
  );
}
