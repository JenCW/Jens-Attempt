import { nanoid } from "nanoid";
import type { Phase } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Props {
  phases: Phase[];
  onChange: (phases: Phase[]) => void;
}

function emptyPhase(): Phase {
  return {
    id: nanoid(6),
    name: "",
    subtitle: "",
    description: "",
    deliverables: [""],
    setup_fee: 0,
    monthly_fee: 0,
    order: 0,
  };
}

export default function PhaseEditor({ phases, onChange }: Props) {
  function addPhase() {
    onChange([...phases, { ...emptyPhase(), order: phases.length }]);
  }

  function removePhase(id: string) {
    onChange(phases.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i })));
  }

  function updatePhase(id: string, updates: Partial<Phase>) {
    onChange(phases.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }

  function updateDeliverable(phaseId: string, idx: number, val: string) {
    const phase = phases.find((p) => p.id === phaseId)!;
    const deliverables = [...phase.deliverables];
    deliverables[idx] = val;
    updatePhase(phaseId, { deliverables });
  }

  function addDeliverable(phaseId: string) {
    const phase = phases.find((p) => p.id === phaseId)!;
    updatePhase(phaseId, { deliverables: [...phase.deliverables, ""] });
  }

  function removeDeliverable(phaseId: string, idx: number) {
    const phase = phases.find((p) => p.id === phaseId)!;
    updatePhase(phaseId, {
      deliverables: phase.deliverables.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="space-y-4">
      {phases.map((phase) => (
        <div key={phase.id} className="bg-admin-surface border border-admin-border rounded p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Phase name (e.g. Foundation)"
                  value={phase.name}
                  onChange={(e) => updatePhase(phase.id, { name: e.target.value })}
                  className="admin-input"
                />
                <input
                  placeholder="Subtitle (e.g. Brand + Website)"
                  value={phase.subtitle || ""}
                  onChange={(e) => updatePhase(phase.id, { subtitle: e.target.value })}
                  className="admin-input"
                />
              </div>
              <textarea
                placeholder="Short description"
                value={phase.description || ""}
                onChange={(e) => updatePhase(phase.id, { description: e.target.value })}
                rows={2}
                className="admin-input w-full resize-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-admin-muted block mb-1">Setup fee ($)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={phase.setup_fee / 100 || ""}
                    onChange={(e) => updatePhase(phase.id, { setup_fee: Math.round(parseFloat(e.target.value || "0") * 100) })}
                    className="admin-input w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-admin-muted block mb-1">Monthly fee ($, 0 = one-time)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={phase.monthly_fee / 100 || ""}
                    onChange={(e) => updatePhase(phase.id, { monthly_fee: Math.round(parseFloat(e.target.value || "0") * 100) })}
                    className="admin-input w-full"
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => removePhase(phase.id)}
              className="text-admin-muted hover:text-red-400 transition-colors mt-1 flex-shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-admin-muted">Deliverables</label>
            {phase.deliverables.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  placeholder={`Deliverable ${i + 1}`}
                  value={d}
                  onChange={(e) => updateDeliverable(phase.id, i, e.target.value)}
                  className="admin-input flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeDeliverable(phase.id, i)}
                  className="text-admin-muted hover:text-red-400 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addDeliverable(phase.id)}
              className="text-xs text-admin-muted hover:text-admin-text transition-colors flex items-center gap-1"
            >
              <Plus size={12} />
              Add deliverable
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addPhase}
        className="flex items-center gap-2 text-sm text-admin-muted hover:text-admin-text transition-colors border border-dashed border-admin-border rounded px-4 py-3 w-full justify-center"
      >
        <Plus size={14} />
        Add phase
      </button>
    </div>
  );
}
