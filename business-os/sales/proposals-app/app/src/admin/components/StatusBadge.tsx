import type { DocStatus } from "@/lib/types";

const COLORS: Record<DocStatus, string> = {
  draft:    "bg-white/5 text-white/40 border border-white/10",
  sent:     "bg-blue-500/10 text-blue-300 border border-blue-500/20",
  viewed:   "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20",
  signed:   "bg-purple-500/10 text-purple-300 border border-purple-500/20",
  paid:     "bg-green-500/10 text-green-300 border border-green-500/20",
  archived: "bg-white/5 text-white/20 border border-white/5",
};

const LABELS: Record<DocStatus, string> = {
  draft:    "Draft",
  sent:     "Sent",
  viewed:   "Viewed",
  signed:   "Signed",
  paid:     "Paid",
  archived: "Archived",
};

export default function StatusBadge({ status }: { status: DocStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${COLORS[status]}`}>
      {LABELS[status]}
    </span>
  );
}
