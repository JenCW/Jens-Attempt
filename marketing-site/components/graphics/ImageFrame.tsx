"use client";

/* ImageFrame — an editorial framed plate.

   With a real `src`: renders the image inside a hairline frame with the brand
   photo filter (grayscale + slight contrast/saturate), masked reveal on scroll,
   and an optional mono caption.

   Without a `src`: renders a framed graphic placeholder — registration marks and
   a mono caption on a deep panel. It NEVER fabricates a photo. This is the
   correct fallback wherever no real image exists.

   Ratios: 4/5 (portrait plate), 16/9 (wide), thin (a slim editorial band). */

import { motion, useReducedMotion } from "framer-motion";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

type Ratio = "4/5" | "16/9" | "thin";

type ImageFrameProps = {
  src?: string;
  alt?: string;
  ratio?: Ratio;
  caption?: string;
  className?: string;
};

const ratioClass: Record<Ratio, string> = {
  "4/5": "aspect-[4/5]",
  "16/9": "aspect-[16/9]",
  thin: "aspect-[5/2]",
};

// Brand photo filter — grayscale-[55%] contrast-[1.05] saturate-[0.9].
const photoFilter = "grayscale-[55%] contrast-[1.05] saturate-[0.9]";

export function ImageFrame({
  src,
  alt = "",
  ratio = "4/5",
  caption,
  className,
}: ImageFrameProps) {
  const reduce = useReducedMotion();

  // Masked reveal: clip from the bottom up, drawing the plate in.
  const reveal = reduce
    ? {}
    : {
        initial: { clipPath: "inset(0 0 100% 0)" },
        whileInView: { clipPath: "inset(0 0 0% 0)" },
        viewport: { once: true, margin: "-10%" },
        transition: { duration: 1, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <figure className={`m-0 ${className ?? ""}`}>
      <div className="relative border border-[var(--border)] rounded-[2px] overflow-hidden bg-[var(--bg-deep)]">
        <motion.div className={`relative w-full ${ratioClass[ratio]}`} {...reveal}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
            />
          ) : (
            <Placeholder caption={caption} />
          )}
        </motion.div>
      </div>

      {caption ? (
        <figcaption className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg3)]">
          <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Placeholder({ caption }: { caption?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-deep)]">
      {/* corner registration marks */}
      <span className="pointer-events-none absolute left-3 top-3 text-[var(--fg4)]">
        <EditorialMarks variant="coords" />
      </span>
      <span className="pointer-events-none absolute bottom-3 right-3 rotate-180 text-[var(--fg4)]">
        <EditorialMarks variant="coords" />
      </span>

      <EditorialMarks variant="plus" className="opacity-70" />

      <span className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg4)]">
        {caption ?? "Plate / placeholder"}
      </span>
    </div>
  );
}
