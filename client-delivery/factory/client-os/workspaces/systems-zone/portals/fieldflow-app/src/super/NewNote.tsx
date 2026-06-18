import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Camera, X, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import TopBar from "../components/TopBar";
import RoutingReview from "./RoutingReview";
import type { Project, Photo, DraftResponse } from "../lib/types";

type ProjectsResp = { ok: boolean; projects: Project[] };
type PhotoResp = { ok: boolean; photo: Photo };

export default function NewNote() {
  const { projectId: routeProjectId } = useParams();
  const nav = useNavigate();
  const [projectId, setProjectId] = useState<string>(routeProjectId || "");
  const [rawText, setRawText] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [draft, setDraft] = useState<DraftResponse | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: projectsData } = useQuery({
    queryKey: ["projects"],
    queryFn: () => api.get<ProjectsResp>("/api/projects"),
  });

  useEffect(() => {
    if (!projectId && projectsData?.projects?.length) {
      setProjectId(projectsData.projects[0].id);
    }
  }, [projectId, projectsData]);

  const draftMutation = useMutation({
    mutationFn: async () => {
      return api.post<DraftResponse>("/api/dispatches/draft", {
        project_id: projectId,
        raw_text: rawText,
        photo_ids: photos.map((p) => p.id),
      });
    },
    onSuccess: (res) => setDraft(res),
  });

  async function handlePhotoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !projectId) return;
    setUploading(true);
    try {
      const dataUri = await fileToDataUri(file);
      // Step 1: upload bytes to Netlify Blobs via the fieldflow-app function
      const uploadRes = await fetch("/.netlify/functions/upload-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          filename: file.name,
          data_uri: dataUri,
        }),
      });
      if (!uploadRes.ok) {
        const j = await uploadRes.json().catch(() => ({}));
        throw new Error(j.error || "Photo upload failed");
      }
      const uploaded = await uploadRes.json();
      // Step 2: record metadata on the backend
      const recorded = await api.post<PhotoResp>("/api/photos", {
        project_id: projectId,
        url: uploaded.url,
        thumbnail_url: uploaded.thumbnail_url,
        width: uploaded.width,
        height: uploaded.height,
        bytes: uploaded.bytes,
      });
      setPhotos((prev) => [...prev, recorded.photo]);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (draft) {
    return (
      <RoutingReview
        draft={draft}
        photos={photos}
        projectId={projectId}
        onBack={() => setDraft(null)}
        onSent={() => {
          nav(`/super/dispatches/${projectId}`);
        }}
      />
    );
  }

  const canSubmit = !!projectId && rawText.trim().length > 0 && !draftMutation.isPending;

  return (
    <div className="min-h-screen bg-cream">
      <TopBar title="New note" back />

      <div className="px-4 py-5 max-w-xl mx-auto space-y-5 pb-32">
        {/* Project picker */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-2">Project</label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full bg-white border border-ink/15 rounded-xl px-4 py-3 text-base"
          >
            {projectsData?.projects?.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Photos */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-2">Photos</label>
          <div className="flex gap-3 flex-wrap">
            {photos.map((ph) => (
              <div key={ph.id} className="relative w-24 h-24 rounded-xl overflow-hidden bg-ink/5">
                <img src={ph.thumbnail_url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== ph.id))}
                  className="absolute top-1 right-1 w-6 h-6 bg-ink/80 text-cream rounded-full flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading || !projectId}
              className="w-24 h-24 rounded-xl border-2 border-dashed border-ink/20 flex flex-col items-center justify-center text-ink/50 hover:border-ink/40 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[11px]">Add photo</span>
                </>
              )}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoPick}
            className="hidden"
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-[11px] tracking-[0.15em] uppercase text-ink/50 mb-2">
            What's the update?
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Dictate or type. e.g. Framer needs to move the kitchen window 6 inches left per the change order."
            rows={7}
            className="w-full bg-white border border-ink/15 rounded-xl px-4 py-3 text-base leading-relaxed"
          />
          <p className="text-xs text-ink/50 mt-2">
            Tap the microphone on your keyboard to dictate. Wispr Flow works here too.
          </p>
        </div>

        {draftMutation.isError ? (
          <p className="text-sm text-red-600">{(draftMutation.error as Error).message}</p>
        ) : null}
      </div>

      {/* Submit bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-cream/95 backdrop-blur border-t border-ink/10 px-4 py-3 safe-bottom">
        <button
          onClick={() => draftMutation.mutate()}
          disabled={!canSubmit}
          className="w-full py-4 bg-ink text-cream rounded-full text-sm tracking-wide disabled:opacity-50 active:scale-[0.99] transition"
        >
          {draftMutation.isPending ? "Thinking…" : "Get AI suggestion"}
        </button>
      </div>
    </div>
  );
}

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
