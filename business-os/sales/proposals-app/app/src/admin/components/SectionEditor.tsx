import { nanoid } from "nanoid";
import type { Section } from "@/lib/types";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  sections: Section[];
  onChange: (sections: Section[]) => void;
}

function emptySection(type: Section["type"] = "text"): Section {
  return { id: nanoid(6), type, title: "", body: "", items: [""], order: 0 };
}

export default function SectionEditor({ sections, onChange }: Props) {
  function addSection(type: Section["type"]) {
    onChange([...sections, { ...emptySection(type), order: sections.length }]);
  }

  function removeSection(id: string) {
    onChange(sections.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i })));
  }

  function updateSection(id: string, updates: Partial<Section>) {
    onChange(sections.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }

  function updateItem(secId: string, idx: number, val: string) {
    const sec = sections.find((s) => s.id === secId)!;
    const items = [...(sec.items ?? [])];
    items[idx] = val;
    updateSection(secId, { items });
  }

  function addItem(secId: string) {
    const sec = sections.find((s) => s.id === secId)!;
    updateSection(secId, { items: [...(sec.items ?? []), ""] });
  }

  function removeItem(secId: string, idx: number) {
    const sec = sections.find((s) => s.id === secId)!;
    updateSection(secId, { items: (sec.items ?? []).filter((_, i) => i !== idx) });
  }

  return (
    <div className="space-y-3">
      {sections.map((sec) => (
        <div key={sec.id} className="bg-admin-surface border border-admin-border rounded p-4 space-y-3">
          <div className="flex items-center justify-between">
            <select
              value={sec.type}
              onChange={(e) => updateSection(sec.id, { type: e.target.value as Section["type"] })}
              className="admin-select text-xs"
            >
              <option value="text">Text</option>
              <option value="list">List</option>
              <option value="callout">Callout</option>
              <option value="divider">Divider</option>
            </select>
            <button
              type="button"
              onClick={() => removeSection(sec.id)}
              className="text-admin-muted hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>

          {sec.type !== "divider" && (
            <>
              <input
                placeholder="Section title"
                value={sec.title || ""}
                onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                className="admin-input w-full"
              />

              {(sec.type === "text" || sec.type === "callout") && (
                <textarea
                  placeholder="Content"
                  value={sec.body || ""}
                  onChange={(e) => updateSection(sec.id, { body: e.target.value })}
                  rows={4}
                  className="admin-input w-full resize-y"
                />
              )}

              {sec.type === "list" && (
                <div className="space-y-1.5">
                  {(sec.items ?? []).map((item, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        placeholder={`Item ${i + 1}`}
                        value={item}
                        onChange={(e) => updateItem(sec.id, i, e.target.value)}
                        className="admin-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(sec.id, i)}
                        className="text-admin-muted hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addItem(sec.id)}
                    className="text-xs text-admin-muted hover:text-admin-text transition-colors flex items-center gap-1"
                  >
                    <Plus size={12} />
                    Add item
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ))}

      <div className="flex gap-2">
        {(["text", "list", "callout", "divider"] as Section["type"][]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => addSection(t)}
            className="flex-1 text-xs text-admin-muted hover:text-admin-text border border-dashed border-admin-border rounded px-3 py-2 transition-colors capitalize"
          >
            + {t}
          </button>
        ))}
      </div>
    </div>
  );
}
