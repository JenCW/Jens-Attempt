import { TaskList } from "@/components/TaskList";

export default function Tasks() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-brand-teal font-semibold">
          Live mirror — source of truth
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-1">Tasks</h1>
        <p className="text-sm text-slate-600 mt-1">
          Open tasks from the source — overdue, today, and upcoming. Tasks land here from communications,
          work sessions, and agent runs. This is a read-only view; manage tasks at the source.
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <TaskList />
      </div>
    </div>
  );
}
