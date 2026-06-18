/* EditorialMarks — thin hairline / teal SVG marks used as editorial punctuation.

   Decorative only: every variant is aria-hidden and carries no meaning.
   Use sparingly — one accent moment per viewport, never as wallpaper.

   Variants:
     plus    — a thin plus / registration cross
     bracket — an open editorial corner bracket
     ticks   — a short run of measure ticks on a hairline
     coords  — a small crosshair with corner ticks (registration mark)
     ring    — a dashed teal ring

   Marks inherit currentColor for hairlines; teal accents are explicit so the
   one-accent-per-viewport rule stays in the caller's hands via placement. */

type EditorialMarksProps = {
  variant?: "plus" | "bracket" | "ticks" | "coords" | "ring";
  className?: string;
};

const hairline = "rgba(255,255,255,0.18)";
const teal = "#2BE9D9";

export function EditorialMarks({ variant = "plus", className }: EditorialMarksProps) {
  const common = {
    className,
    "aria-hidden": true as const,
    focusable: "false" as const,
    xmlns: "http://www.w3.org/2000/svg",
  };

  switch (variant) {
    case "plus":
      return (
        <svg {...common} viewBox="0 0 24 24" width="24" height="24" fill="none">
          <path d="M12 2v20M2 12h20" stroke={teal} strokeWidth="1" />
        </svg>
      );

    case "bracket":
      return (
        <svg {...common} viewBox="0 0 24 24" width="24" height="24" fill="none">
          <path d="M8 2H2v6M2 16v6h6" stroke={hairline} strokeWidth="1" />
        </svg>
      );

    case "ticks":
      return (
        <svg {...common} viewBox="0 0 80 12" width="80" height="12" fill="none">
          <path d="M0 11h80" stroke={hairline} strokeWidth="1" />
          <path
            d="M0 11V4M16 11V7M32 11V7M48 11V7M64 11V4M80 11V7"
            stroke={hairline}
            strokeWidth="1"
          />
          <path d="M0 11V1" stroke={teal} strokeWidth="1" />
        </svg>
      );

    case "coords":
      return (
        <svg {...common} viewBox="0 0 32 32" width="32" height="32" fill="none">
          {/* corner ticks */}
          <path
            d="M2 2h5M2 2v5M30 2h-5M30 2v5M2 30h5M2 30v-5M30 30h-5M30 30v-5"
            stroke={hairline}
            strokeWidth="1"
          />
          {/* crosshair */}
          <path d="M16 8v16M8 16h16" stroke={teal} strokeWidth="1" />
          <circle cx="16" cy="16" r="3" stroke={teal} strokeWidth="1" />
        </svg>
      );

    case "ring":
      return (
        <svg {...common} viewBox="0 0 40 40" width="40" height="40" fill="none">
          <circle
            cx="20"
            cy="20"
            r="18"
            stroke={teal}
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        </svg>
      );

    default:
      return null;
  }
}
