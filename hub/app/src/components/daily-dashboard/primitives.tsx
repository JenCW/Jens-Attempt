import type { ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";

// Anchor that picks external semantics from href + adds the dashed-underline hover.
export function L({
  href,
  children,
  className = "",
  external,
  title,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  title?: string;
}) {
  const ext = external || href.startsWith("http");
  return (
    <a
      href={href}
      target={ext ? "_blank" : undefined}
      rel={ext ? "noopener noreferrer" : undefined}
      title={title}
      className={`hover:text-brand-teal hover:underline underline-offset-2 decoration-brand-teal/60 transition-colors ${className}`}
    >
      {children}
    </a>
  );
}

export function SourcePill({ href, label }: { href: string; label: string }) {
  return (
    <L
      href={href}
      external
      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-mono text-slate-500 hover:!no-underline"
      title={`Source: ${label}`}
    >
      <ExternalLink className="w-2.5 h-2.5" strokeWidth={2.4} />
      <span className="border-b border-dotted border-slate-300 hover:border-brand-teal">{label}</span>
    </L>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <article className={`rounded-md border border-slate-200 bg-white ${className}`}>
      {children}
    </article>
  );
}

export function CardHeader({
  eyebrow,
  title,
  hint,
  source,
  action,
}: {
  eyebrow?: string;
  title: string;
  hint?: string;
  source?: { label: string; href: string };
  action?: { label: string; href: string };
}) {
  return (
    <div className="px-4 pt-2.5 pb-2 border-b border-slate-200 flex items-baseline justify-between gap-3">
      <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
        <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 leading-tight">{title}</h3>
        {eyebrow && (
          <span className="font-mono text-[9px] uppercase tracking-eyebrow text-slate-400">{eyebrow}</span>
        )}
        {hint && <span className="text-[11px] text-slate-500 leading-snug">{hint}</span>}
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {source && <SourcePill href={source.href} label={source.label} />}
        {action && (
          <L
            href={action.href}
            external
            className="font-mono text-[10px] uppercase tracking-pill text-slate-600 font-medium hover:!no-underline flex items-center gap-1"
          >
            {action.label}
            <ArrowRight className="w-2.5 h-2.5" />
          </L>
        )}
      </div>
    </div>
  );
}

// Compact relative age for row timestamps: "5m", "3h", "2d".
export function ageLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return d === 1 ? "1d" : `${d}d`;
}

// Shared severity/priority colour maps used by multiple cards.
export const priColor: Record<"urgent" | "waiting" | "done", string> = {
  urgent: "text-rose-700 bg-rose-50 border-rose-300",
  waiting: "text-amber-800 bg-amber-50 border-amber-300",
  done: "text-emerald-700 bg-emerald-50 border-emerald-300",
};

export const priDot: Record<"urgent" | "waiting" | "done", string> = {
  urgent: "bg-rose-500",
  waiting: "bg-amber-500",
  done: "bg-emerald-500",
};

export const priBorder: Record<"urgent" | "waiting" | "done", string> = {
  urgent: "border-rose-500",
  waiting: "border-amber-500",
  done: "border-emerald-500",
};
