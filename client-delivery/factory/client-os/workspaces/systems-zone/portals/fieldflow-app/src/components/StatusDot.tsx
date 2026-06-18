type Props = {
  state: "pending" | "confirmed" | "declined" | "failed";
  size?: "sm" | "md";
};

const COLOR: Record<Props["state"], string> = {
  pending: "bg-ink/20",
  confirmed: "bg-emerald-500",
  declined: "bg-amber-500",
  failed: "bg-red-500",
};

export default function StatusDot({ state, size = "md" }: Props) {
  const s = size === "sm" ? "w-2 h-2" : "w-2.5 h-2.5";
  return <span className={`inline-block rounded-full ${s} ${COLOR[state]}`} aria-label={state} />;
}
