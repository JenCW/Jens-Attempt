import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Card, CardHeader, priBorder } from "./primitives";

type HubTask = {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  source?: string;
};

function groupTasks(tasks: HubTask[], todayStr: string) {
  const open = tasks.filter((t) => !t.completed);
  return {
    Overdue: open.filter((t) => t.dueDate < todayStr),
    Today: open.filter((t) => t.dueDate >= todayStr),
  };
}

export default function ActionPipelineCard() {
  const [tasks, setTasks] = useState<HubTask[]>([]);
  const [error, setError] = useState<string | null>(null);
  const todayStr = new Date().toISOString().slice(0, 10);

  const load = useCallback(() => {
    fetchApi<HubTask[]>(`/tasks?date=${todayStr}`)
      .then((list) => {
        setTasks(list);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, [todayStr]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (task: HubTask) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    try {
      await fetchApi(`/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed }),
      });
    } catch {
      load(); // revert to server truth on failure
    }
  };

  const groups = groupTasks(tasks, todayStr);
  const openCount = groups.Overdue.length + groups.Today.length;

  return (
    <Card>
      <CardHeader
        eyebrow="To-dos"
        title="Today's to-dos"
        hint="Check one off here and it's done everywhere."
        action={{ label: "Open tasks", href: "#/tasks" }}
      />
      <div className="px-5 py-3 space-y-4">
        {error && (
          <div className="text-xs text-red-600 font-medium">Couldn't reach the Hub API: {error}</div>
        )}
        {!error && openCount === 0 && (
          <div className="text-sm text-slate-500 py-2">Nothing open. Pipeline is clear.</div>
        )}
        {Object.entries(groups).map(([status, items]) =>
          items.length === 0 ? null : (
            <div key={status}>
              <div className="flex items-center gap-2 mb-1.5">
                <div className="font-mono text-[10px] uppercase tracking-eyebrow text-slate-500 font-semibold">
                  {status}
                </div>
                <span className="text-[10px] text-slate-400 tabular-nums font-mono">({items.length})</span>
              </div>
              <ul className="space-y-1.5">
                {items.map((t) => (
                  <li
                    key={t.id}
                    className={`text-sm leading-snug border-l-2 pl-3 hover:border-brand-teal transition-colors ${
                      status === "Overdue" ? priBorder.urgent : priBorder.waiting
                    }`}
                  >
                    <label className="flex items-baseline gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={t.completed}
                        onChange={() => toggle(t)}
                        className="accent-[var(--brand-teal,#21B9B2)] translate-y-[1px] shrink-0"
                      />
                      <span className="font-medium tracking-tight text-slate-900 leading-snug">{t.title}</span>
                      <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0 ml-auto">
                        {t.dueDate}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>
    </Card>
  );
}
