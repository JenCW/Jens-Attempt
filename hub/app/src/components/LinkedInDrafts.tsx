import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface LinkedInPost {
  pillar?: string;
  format?: string;
  body?: string;
  hashtags?: string[] | string;
  suggested_day?: string;
  suggested_time?: string;
}

interface LinkedInDraftBatch {
  id: string;
  week_of: string;
  warning?: string | null;
  source?: string;
  createdAt: string;
  posts: LinkedInPost[];
}

function toHashtags(value: LinkedInPost["hashtags"]): string {
  if (Array.isArray(value)) return value.join(" ");
  return value || "";
}

export function LinkedInDrafts() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["linkedin-drafts"],
    queryFn: () => fetchApi<LinkedInDraftBatch[]>("/linkedin/drafts?limit=6"),
  });

  if (isLoading) {
    return <div className="text-sm text-[color:var(--muted)]">Loading LinkedIn drafts...</div>;
  }

  if (!data.length) {
    return (
      <div className="rounded-md border border-dashed border-[color:var(--line)] bg-white/75 p-4 text-sm text-[color:var(--muted)]">
        No LinkedIn drafts yet. Once your weekly automation runs, they will show up here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.map((batch) => (
        <div key={batch.id} className="rounded-md border border-[color:var(--line)] bg-[#f7f3eb] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[color:var(--ink)]">Week of {batch.week_of}</h3>
            <span className="text-xs text-[color:var(--muted)]">{new Date(batch.createdAt).toLocaleString()}</span>
          </div>

          {batch.warning ? (
            <p className="mb-3 rounded bg-amber-50 px-2 py-1 text-xs text-amber-700">{batch.warning}</p>
          ) : null}

          <div className="space-y-3">
            {batch.posts.slice(0, 3).map((post, index) => (
              <div key={`${batch.id}-${index}`} className="rounded border border-[color:var(--line)] bg-white p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.09em] text-[color:var(--muted)]">
                  Post {index + 1} · {post.pillar || "General"} · {post.format || "text_post"}
                </p>
                <p className="mb-2 whitespace-pre-line text-sm text-[color:var(--ink-soft)]">{post.body || ""}</p>
                <p className="text-xs text-[color:var(--muted)]">
                  {post.suggested_day || ""} {post.suggested_time ? `at ${post.suggested_time}` : ""}
                </p>
                <p className="mt-1 text-xs text-[color:var(--muted)]">{toHashtags(post.hashtags)}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
