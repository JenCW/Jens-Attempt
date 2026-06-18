import AgentCommandCenter from "@/components/AgentCommandCenter";
import { AgentControl } from "@/components/AgentControl";
import { Automations } from "@/components/Automations";
import { SystemsStatus } from "@/components/SystemsStatus";

export default function AgentsRuns() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-brand-teal font-semibold">
          Phase 1 — wraps existing agent components
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-1">
          Agents / Runs / Work Sessions
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Status grid for every agent · last run · errors · next action. Outstanding work, automations, and
          systems health all in one place. Git activity feed lands in phase 5 (wires to{" "}
          <code className="font-mono text-xs">/intelligence/workspace</code>).
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <AgentCommandCenter />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <SystemsStatus />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <AgentControl />
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <Automations />
      </div>
    </div>
  );
}
