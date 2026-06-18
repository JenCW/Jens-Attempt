import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// To-dos board — dark editorial brand: charcoal cards, one teal accent, Poppins,
// hairline borders. Two-way: checking a card marks it done at the source.

export interface MissionTask {
  id: string;
  title: string;
  status: "planned" | "in_progress" | "waiting_on" | "done";
  completed: boolean;
  project: string;
  details: string;
  nextStep: string;
  priority: string;
  dueDate: string | null;
  overdue: boolean;
  dueToday: boolean;
}

interface MissionTasksResponse {
  ok: boolean;
  error?: string;
  tasks: MissionTask[];
  lanes: { todo: number; waiting: number; done: number };
}

// Date as quiet mono text — never an alarm pill. Overdue is signalled by the
// card's amber left rail, not a red tag.
function dueText(t: MissionTask): { text: string; cls: string } | null {
  if (!t.dueDate) return null;
  if (t.dueToday) return { text: "today", cls: "text-[#0E7C77]" };
  return { text: t.dueDate.slice(5), cls: "text-black/40" };
}

const LANE = {
  todo: { label: "To do", dot: "#2BE9D9" },
  waiting: { label: "Waiting", dot: "#C9A84C" },
  done: { label: "Done", dot: "#5A6E62" },
};

function Checkbox({ task, onCheck, size = 15 }: { task: MissionTask; onCheck: (t: MissionTask) => void; size?: number }) {
  const done = task.status === "done";
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onCheck(task); }}
      aria-label={done ? "mark not done" : "mark done"}
      style={{ width: size, height: size }}
      className={`mt-[1px] shrink-0 rounded-full border flex items-center justify-center transition-all ${
        done
          ? "bg-[#21B9B2] border-[#21B9B2] text-[#062621]"
          : "border-black/30 opacity-60 group-hover:opacity-100 hover:!border-[#0E7C77] hover:shadow-[0_0_0_3px_rgba(33,185,178,0.15)]"
      }`}
    >
      {done && <span className="text-[9px] leading-none font-bold">✓</span>}
    </button>
  );
}

// Big focal tile — the next thing in a lane. Breaks the uniform-row monotony.
function FeaturedCard({ task, onCheck, onOpen, pending }: { task: MissionTask; onCheck: (t: MissionTask) => void; onOpen: (t: MissionTask) => void; pending: boolean }) {
  const due = dueText(task);
  return (
    <div
      onClick={() => onOpen(task)}
      className={`group relative cursor-pointer rounded-[14px] bg-[#F5F0E8] px-4 py-3.5 border border-black/10 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.6)] transition-all duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white hover:border-[rgba(33,185,178,0.55)] hover:-translate-y-[2px] ${
        pending ? "opacity-40" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#0E7C77]">Next up</span>
        {due && <span className={`font-mono text-[9px] tabular-nums ${due.cls}`}>{due.text}</span>}
      </div>
      <div className="flex items-start gap-2.5">
        <Checkbox task={task} onCheck={onCheck} size={17} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-snug font-medium text-[#141414]">{task.title}</p>
          {task.nextStep && <p className="text-[10.5px] text-black/55 mt-1.5 line-clamp-2">{task.nextStep}</p>}
        </div>
      </div>
    </div>
  );
}

// Compact row — everything after the featured tile.
function TaskCard({ task, onCheck, onOpen, pending }: { task: MissionTask; onCheck: (t: MissionTask) => void; onOpen: (t: MissionTask) => void; pending: boolean }) {
  const due = dueText(task);
  const done = task.status === "done";
  return (
    <div
      onClick={() => onOpen(task)}
      className={`group relative cursor-pointer rounded-[8px] bg-[#F5F0E8] px-3 py-1.5 border border-black/10 transition-all duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white hover:border-[rgba(33,185,178,0.55)] hover:translate-x-[2px] ${
        pending ? "opacity-40" : ""
      }`}
    >
      <div className="flex items-center gap-2.5">
        <Checkbox task={task} onCheck={onCheck} size={13} />
        <p
          className={`flex-1 min-w-0 truncate text-[11px] leading-snug font-normal ${
            done ? "text-black/35 line-through decoration-black/20" : "text-[#141414]"
          }`}
        >
          {task.title}
        </p>
        {due && <span className={`shrink-0 font-mono text-[9px] tabular-nums ${due.cls}`}>{due.text}</span>}
      </div>
    </div>
  );
}

function Column({
  laneKey,
  tasks,
  onCheck,
  onOpen,
  pendingId,
}: {
  laneKey: keyof typeof LANE;
  tasks: MissionTask[];
  onCheck: (t: MissionTask) => void;
  onOpen: (t: MissionTask) => void;
  pendingId: string | null;
}) {
  const lane = LANE[laneKey];
  return (
    <div className="flex flex-col min-w-0 rounded-[16px] bg-[#1C1C1A] ring-1 ring-white/[0.05] p-3">
      <div className="flex items-center gap-2 mb-2 px-1.5 pt-1">
        <span className="w-2 h-2 rounded-full" style={{ background: lane.dot, boxShadow: `0 0 8px ${lane.dot}66` }} />
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] font-semibold text-[#B8B8B2]">
          {lane.label}
        </span>
        <span className="font-mono text-[10px] text-[#5E5E58] tabular-nums">{tasks.length}</span>
      </div>
      <div className="flex flex-col gap-1.5 max-h-[420px] overflow-y-auto pr-0.5">
        {tasks[0] && (
          <FeaturedCard task={tasks[0]} onCheck={onCheck} onOpen={onOpen} pending={pendingId === tasks[0].id} />
        )}
        {tasks.slice(1).map((t) => (
          <TaskCard key={t.id} task={t} onCheck={onCheck} onOpen={onOpen} pending={pendingId === t.id} />
        ))}
        {tasks.length === 0 && <p className="text-[11px] text-[#4A4A45] py-2 text-center">clear</p>}
      </div>
    </div>
  );
}

// The chief-of-staff panel — clicking a card opens here. You see the item, tell
// it what to do; it acts and updates the source + the hub. (The "do the work"
// engine wires in next; marking done already writes through both ways.)
function TaskDrawer({
  task,
  onClose,
  onCheck,
}: {
  task: MissionTask;
  onClose: () => void;
  onCheck: (t: MissionTask) => void;
}) {
  const [instruction, setInstruction] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setRunning(true); setResult(null); setError(null);
    try {
      const r = await fetchApi<{ ok: boolean; result?: string; error?: string }>("/mission/act", {
        method: "POST",
        body: JSON.stringify({ kind: "task", title: task.title, details: task.details, nextStep: task.nextStep, instruction }),
      });
      if (r.ok) setResult(r.result || "");
      else setError(r.error || "Engine error");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Engine error");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[420px] h-full bg-[#141414] border-l border-white/10 shadow-[-20px_0_60px_rgba(0,0,0,0.5)] flex flex-col"
      >
        <div className="px-5 pt-5 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-[#21B9B2]">Chief of Staff</span>
            <button onClick={onClose} className="text-white/40 hover:text-white text-[18px] leading-none">×</button>
          </div>
          <p className="text-[15px] text-white/95 leading-snug">{task.title}</p>
          <div className="flex items-center gap-2 mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
            <span>{task.project}</span>
            {task.dueDate && <span>· due {task.dueDate}</span>}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {task.details && (
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1.5">Details</div>
              <p className="text-[12px] text-white/70 leading-relaxed whitespace-pre-wrap">{task.details}</p>
            </div>
          )}
          {task.nextStep && (
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1.5">Waiting on</div>
              <p className="text-[12px] text-[#80F2E8]/80 leading-relaxed">{task.nextStep}</p>
            </div>
          )}
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1.5">Tell the chief of staff</div>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="What do you want done? (e.g. draft the reply, book it, update the CRM)"
              className="w-full h-20 rounded-lg bg-[#1C1C1A] border border-white/10 px-3 py-2 text-[12px] text-white/90 placeholder:text-white/30 focus:outline-none focus:border-[#21B9B2]/60 resize-none"
            />
            <button
              onClick={send}
              disabled={!instruction.trim() || running}
              className="mt-2 w-full rounded-full bg-[#21B9B2] text-[#062621] text-[12px] font-semibold py-2.5 disabled:opacity-40 hover:bg-[#2BE9D9] transition-colors"
            >
              {running ? "Working…" : "Send to chief of staff →"}
            </button>
            {result && (
              <div className="mt-3 rounded-lg bg-[#1C1C1A] border border-white/10 px-3 py-2.5 text-[12px] text-white/85 leading-relaxed whitespace-pre-wrap">
                {result}
              </div>
            )}
            {error && <p className="mt-2 text-[11px] text-[#F2B8B5]">{error}</p>}
            <p className="text-[10px] text-white/30 mt-1.5 text-center">Does the work; nothing sends without your tap.</p>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-white/[0.07]">
          <button
            onClick={() => { onCheck(task); onClose(); }}
            className="w-full rounded-full border border-white/15 text-white/85 text-[12px] py-2.5 hover:bg-white/5 transition-colors"
          >
            {task.status === "done" ? "Mark not done" : "✓ Mark done"} — updates Airtable + hub
          </button>
        </div>
      </div>
    </div>
  );
}

export function TaskList() {
  const qc = useQueryClient();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [openTask, setOpenTask] = useState<MissionTask | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["mission-tasks"],
    queryFn: () => fetchApi<MissionTasksResponse>("/mission/tasks"),
  });

  const mutate = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetchApi(`/mission/tasks/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onMutate: ({ id }) => setPendingId(id),
    onSettled: () => {
      setPendingId(null);
      qc.invalidateQueries({ queryKey: ["mission-tasks"] });
    },
  });

  const onCheck = (t: MissionTask) =>
    mutate.mutate({ id: t.id, status: t.status === "done" ? "planned" : "done" });

  if (isLoading) return <p className="text-[12px] text-[#7C7C76]">Loading your to-dos…</p>;
  if (!data || !data.ok) {
    return <p className="text-[12px] text-[#7C7C76]">Can't reach your to-do list{data?.error ? ` — ${data.error}` : ""}.</p>;
  }

  const tasks = data.tasks;
  if (tasks.length === 0) return <p className="text-[12px] text-[#7C7C76]">Nothing on your list right now.</p>;

  const byDate = (a: MissionTask, b: MissionTask) =>
    Number(b.overdue) - Number(a.overdue) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999");

  // Collapse repeats of the same recurring thing (e.g. five "Daily briefing"
  // rows) down to one — strip trailing dates/numbers, keep the first.
  const stem = (title: string) =>
    title
      .split(/\s[—–-]\s/)[0]
      .replace(/\b\d{4}-\d\d-\d\d\b|\b[A-Za-z]{3,9}\s\d{1,2}\b|\d+/g, "")
      .trim()
      .toLowerCase();
  const dedupe = (list: MissionTask[]) => {
    const seen = new Map<string, MissionTask>();
    for (const t of list) if (!seen.has(stem(t.title))) seen.set(stem(t.title), t);
    return [...seen.values()];
  };

  const todo = dedupe(tasks.filter((t) => t.status === "planned").sort(byDate));
  const waiting = dedupe(tasks.filter((t) => t.status === "waiting_on").sort(byDate));

  // Done from yesterday doesn't belong above the fold — it lives on "Open all".
  return (
    <>
      <div className="grid grid-cols-1 gap-3">
        <Column laneKey="todo" tasks={todo} onCheck={onCheck} onOpen={setOpenTask} pendingId={pendingId} />
        <Column laneKey="waiting" tasks={waiting} onCheck={onCheck} onOpen={setOpenTask} pendingId={pendingId} />
      </div>
      {openTask && <TaskDrawer task={openTask} onClose={() => setOpenTask(null)} onCheck={onCheck} />}
    </>
  );
}
