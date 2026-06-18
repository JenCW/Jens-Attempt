import { useState } from "react";
import { X } from "lucide-react";
import type { Photo } from "../lib/types";

type Props = { photos: Photo[] };

export default function PhotoFeed({ photos }: Props) {
  const [lightbox, setLightbox] = useState<Photo | null>(null);

  if (photos.length === 0) {
    return <p className="text-ink/50 text-sm">No photos yet.</p>;
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        {photos.map((p) => (
          <button
            key={p.id}
            onClick={() => setLightbox(p)}
            className="relative aspect-square overflow-hidden rounded-lg bg-ink/5 active:opacity-80"
          >
            <img
              src={p.thumbnail_url}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {lightbox ? (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 bg-ink/95 z-50 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-cream/10 text-cream flex items-center justify-center safe-top"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightbox.url}
            alt=""
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        </div>
      ) : null}
    </>
  );
}
