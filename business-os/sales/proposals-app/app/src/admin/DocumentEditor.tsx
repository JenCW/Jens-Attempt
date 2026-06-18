import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdminApi } from "@/lib/api";
import type { Document, Section, Phase } from "@/lib/types";
import PhaseEditor from "./components/PhaseEditor";
import SectionEditor from "./components/SectionEditor";
import { Save, ArrowLeft, Eye } from "lucide-react";

const DEFAULT_TERMS = `## Terms & Conditions

**Payment Terms**
50% due upon signing. Remaining 50% due upon project completion. Monthly retainer begins 30 days after project start.

**Scope**
Work is limited to deliverables listed in the phases above. Any additions require a separate written agreement.

**Intellectual Property**
All deliverables become the property of the client upon receipt of final payment.

**Revisions**
Each phase includes up to 2 rounds of revisions. Additional revisions billed at $150/hr.

**Termination**
Either party may terminate with 30 days written notice. Work completed to that point will be billed at the prorated monthly rate.

**Confidentiality**
Both parties agree to keep proprietary information confidential.`;

interface Props {
  adminKey: string;
  mode: "create" | "edit";
}

export default function DocumentEditor({ adminKey, mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: existing } = useQuery({
    queryKey: ["document", id],
    queryFn: () => fetchAdminApi<Document>(`/admin/documents/${id}`, adminKey),
    enabled: mode === "edit" && !!id,
  });

  const [form, setForm] = useState({
    type: "proposal" as "proposal" | "contract",
    client_name: "",
    client_email: "",
    client_company: "",
    client_phone: "",
    airtable_record_id: "",
    title: "",
    intro: "",
    sections: [] as Section[],
    phases: [] as Phase[],
    terms: DEFAULT_TERMS,
    total_amount: "",
    deposit_amount: "",
    internal_notes: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        type: existing.type,
        client_name: existing.client_name,
        client_email: existing.client_email,
        client_company: existing.client_company ?? "",
        client_phone: existing.client_phone ?? "",
        airtable_record_id: existing.airtable_record_id ?? "",
        title: existing.title,
        intro: existing.intro ?? "",
        sections: existing.sections,
        phases: existing.phases,
        terms: existing.terms ?? DEFAULT_TERMS,
        total_amount: String(existing.total_amount / 100),
        deposit_amount: String(existing.deposit_amount / 100),
        internal_notes: existing.internal_notes ?? "",
      });
    }
  }, [existing]);

  const save = useMutation({
    mutationFn: (data: object) => {
      if (mode === "create") {
        return fetchAdminApi<Document>("/admin/documents", adminKey, {
          method: "POST",
          body: JSON.stringify(data),
        });
      }
      return fetchAdminApi<Document>(`/admin/documents/${id}`, adminKey, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (doc) => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      if (mode === "create") {
        navigate(`/admin/${doc.id}`);
      } else {
        qc.invalidateQueries({ queryKey: ["document", id] });
      }
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate({
      ...form,
      total_amount: Math.round(parseFloat(form.total_amount || "0") * 100),
      deposit_amount: Math.round(parseFloat(form.deposit_amount || "0") * 100),
    });
  }

  function field(key: keyof typeof form) {
    return {
      value: form[key] as string,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value })),
    };
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={() => navigate(mode === "edit" && id ? `/admin/${id}` : "/admin")}
          className="flex items-center gap-2 text-admin-muted hover:text-admin-text transition-colors text-sm"
        >
          <ArrowLeft size={14} />
          {mode === "edit" ? "Back" : "Dashboard"}
        </button>
        <div className="flex items-center gap-3">
          {mode === "edit" && existing && (
            <button
              type="button"
              onClick={() => window.open(`/p/${existing.slug}`, "_blank")}
              className="flex items-center gap-2 text-sm text-admin-muted hover:text-admin-text transition-colors border border-admin-border rounded px-3 py-2"
            >
              <Eye size={14} />
              Preview
            </button>
          )}
          <button
            type="submit"
            disabled={save.isPending}
            className="flex items-center gap-2 bg-white text-ink px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
          >
            <Save size={14} />
            {save.isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {save.error && (
        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
          {(save.error as Error).message}
        </div>
      )}

      <div className="space-y-8">
        {/* Type + Client */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Document</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-admin-muted block mb-1">Type</label>
              <select {...field("type")} className="admin-select w-full">
                <option value="proposal">Proposal</option>
                <option value="contract">Contract</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-admin-muted block mb-1">Document title</label>
            <input
              {...field("title")}
              placeholder="e.g. A System Built for Webb Custom Homes"
              required
              className="admin-input w-full text-base"
            />
          </div>
        </section>

        {/* Client info */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Client</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-admin-muted block mb-1">Name *</label>
              <input {...field("client_name")} required placeholder="Marcus Webb" className="admin-input w-full" />
            </div>
            <div>
              <label className="text-xs text-admin-muted block mb-1">Email *</label>
              <input {...field("client_email")} type="email" required placeholder="marcus@webbhomes.com" className="admin-input w-full" />
            </div>
            <div>
              <label className="text-xs text-admin-muted block mb-1">Company</label>
              <input {...field("client_company")} placeholder="Webb Custom Homes" className="admin-input w-full" />
            </div>
            <div>
              <label className="text-xs text-admin-muted block mb-1">Phone</label>
              <input {...field("client_phone")} placeholder="(714) 555-0100" className="admin-input w-full" />
            </div>
            <div>
              <label className="text-xs text-admin-muted block mb-1">Airtable Record ID</label>
              <input {...field("airtable_record_id")} placeholder="recXXXXXXXXXXXXXX" className="admin-input w-full" />
            </div>
          </div>
        </section>

        {/* Intro */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Intro / Story</h2>
          <p className="text-xs text-admin-muted mb-3">Start with their story, not yours. Acknowledge their success. Show you understand their business.</p>
          <textarea
            {...field("intro")}
            placeholder="Marcus, you've built 14 homes in Orange County over the past six years..."
            rows={6}
            className="admin-input w-full resize-y"
          />
        </section>

        {/* Content sections */}
        <section>
          <h2 className="text-caps text-admin-muted mb-1">Content Sections</h2>
          <p className="text-xs text-admin-muted mb-4">Problem → Opportunity → Solution → How it works. Price comes last.</p>
          <SectionEditor
            sections={form.sections}
            onChange={(sections) => setForm((f) => ({ ...f, sections }))}
          />
        </section>

        {/* Phases */}
        <section>
          <h2 className="text-caps text-admin-muted mb-1">Phases & Pricing</h2>
          <p className="text-xs text-admin-muted mb-4">Phase 1 = lowest entry point. Each phase builds on the last.</p>
          <PhaseEditor
            phases={form.phases}
            onChange={(phases) => setForm((f) => ({ ...f, phases }))}
          />
        </section>

        {/* Financial totals */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Investment Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-admin-muted block mb-1">Total amount ($)</label>
              <input
                type="number"
                step="0.01"
                {...field("total_amount")}
                placeholder="0.00"
                className="admin-input w-full"
              />
            </div>
            <div>
              <label className="text-xs text-admin-muted block mb-1">Deposit to collect at signing ($)</label>
              <input
                type="number"
                step="0.01"
                {...field("deposit_amount")}
                placeholder="0.00"
                className="admin-input w-full"
              />
            </div>
          </div>
        </section>

        {/* Terms */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Terms & Conditions</h2>
          <textarea
            {...field("terms")}
            rows={12}
            className="admin-input w-full resize-y font-mono text-xs"
          />
        </section>

        {/* Internal notes */}
        <section>
          <h2 className="text-caps text-admin-muted mb-4">Internal Notes</h2>
          <textarea
            {...field("internal_notes")}
            placeholder="Notes visible only to you — never shown to client"
            rows={3}
            className="admin-input w-full resize-none"
          />
        </section>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          disabled={save.isPending}
          className="flex items-center gap-2 bg-white text-ink px-6 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
        >
          <Save size={14} />
          {save.isPending ? "Saving..." : mode === "create" ? "Create document" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
