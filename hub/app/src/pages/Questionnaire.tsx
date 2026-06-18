import { DiscoveryQuestionnaire } from "@/components/DiscoveryQuestionnaire";

export default function Questionnaire() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-brand-teal font-semibold">
          Section 6 · Clients · Questionnaire
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-1">Discovery Questionnaire</h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate the discovery questionnaire for a new builder. Sends via Netlify
          <code className="font-mono text-xs"> /questionnaire-generate</code>; reply lands in
          Airtable + the client folder.
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <DiscoveryQuestionnaire />
      </div>
    </div>
  );
}
