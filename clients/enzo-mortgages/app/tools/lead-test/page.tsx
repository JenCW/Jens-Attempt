"use client";

import { useState } from "react";
import Link from "next/link";

const leadTypes = [
  "Purchase",
  "Refinance",
  "Home Purchase",
  "Cash-Out Refinance",
];

const timelines = [
  "asap",
  "1-3months",
  "3-6months",
  "6plus",
  "exploring",
];

export default function LeadTestPage() {
  const [leadPayload, setLeadPayload] = useState({
    firstName: "Test",
    lastName: "Lead",
    email: "test@example.com",
    phone: "9495551234",
    leadType: "Purchase",
    loanType: "",
    timeline: "asap",
    source: "tools/lead-test",
    message: "Lead test submission",
  });
  const [leadResponse, setLeadResponse] = useState<string>("");
  const [leadStatus, setLeadStatus] = useState<number | null>(null);
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const [valuationPayload, setValuationPayload] = useState({
    firstName: "Test",
    lastName: "Valuation",
    email: "test@example.com",
    address: "123 Main St",
    zipCode: "92612",
  });
  const [valuationResponse, setValuationResponse] = useState<string>("");
  const [valuationStatus, setValuationStatus] = useState<number | null>(null);
  const [valuationSubmitting, setValuationSubmitting] = useState(false);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadSubmitting(true);
    setLeadStatus(null);
    setLeadResponse("");

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadPayload),
      });
      setLeadStatus(response.status);
      const data = await response.json().catch(() => ({}));
      setLeadResponse(JSON.stringify(data, null, 2));
    } catch (error) {
      setLeadResponse(JSON.stringify({ error: "Network error", details: String(error) }, null, 2));
    } finally {
      setLeadSubmitting(false);
    }
  };

  const handleValuationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValuationSubmitting(true);
    setValuationStatus(null);
    setValuationResponse("");

    try {
      const response = await fetch("/api/property/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valuationPayload),
      });
      setValuationStatus(response.status);
      const data = await response.json().catch(() => ({}));
      setValuationResponse(JSON.stringify(data, null, 2));
    } catch (error) {
      setValuationResponse(JSON.stringify({ error: "Network error", details: String(error) }, null, 2));
    } finally {
      setValuationSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-12">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Lead Intake Test</h1>
        <p className="text-sm text-muted-foreground">
          Use this to validate Airtable capture and schema compatibility.
        </p>
      </div>

      <section className="border border-border rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-foreground">/api/lead/intake</h2>
        <form onSubmit={handleLeadSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First name"
              value={leadPayload.firstName}
              onChange={(e) => setLeadPayload({ ...leadPayload, firstName: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            />
            <input
              type="text"
              placeholder="Last name"
              value={leadPayload.lastName}
              onChange={(e) => setLeadPayload({ ...leadPayload, lastName: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Email"
              value={leadPayload.email}
              onChange={(e) => setLeadPayload({ ...leadPayload, email: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
              required
            />
            <input
              type="tel"
              placeholder="Phone"
              value={leadPayload.phone}
              onChange={(e) => setLeadPayload({ ...leadPayload, phone: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <select
              value={leadPayload.leadType}
              onChange={(e) => setLeadPayload({ ...leadPayload, leadType: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            >
              {leadTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <select
              value={leadPayload.timeline}
              onChange={(e) => setLeadPayload({ ...leadPayload, timeline: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            >
              {timelines.map((timeline) => (
                <option key={timeline} value={timeline}>
                  {timeline}
                </option>
              ))}
            </select>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Loan type"
              value={leadPayload.loanType}
              onChange={(e) => setLeadPayload({ ...leadPayload, loanType: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            />
            <input
              type="text"
              placeholder="Source"
              value={leadPayload.source}
              onChange={(e) => setLeadPayload({ ...leadPayload, source: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
            />
          </div>
          <textarea
            placeholder="Message"
            value={leadPayload.message}
            onChange={(e) => setLeadPayload({ ...leadPayload, message: e.target.value })}
            className="w-full px-3 py-2 border border-border bg-background text-foreground"
            rows={3}
          />
          <button
            type="submit"
            disabled={leadSubmitting}
            className="px-4 py-2 bg-primary text-primary-foreground rounded disabled:opacity-60"
          >
            {leadSubmitting ? "Submitting..." : "Send Lead"}
          </button>
        </form>
        <div className="text-sm text-muted-foreground">
          Status: {leadStatus ?? "n/a"}
        </div>
        <pre className="bg-muted/40 border border-border rounded p-3 text-xs overflow-auto">
{leadResponse || "Response will appear here."}
        </pre>
      </section>

      <section className="border border-border rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-foreground">/api/property/valuation</h2>
        <form onSubmit={handleValuationSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First name"
              value={valuationPayload.firstName}
              onChange={(e) => setValuationPayload({ ...valuationPayload, firstName: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
              required
            />
            <input
              type="text"
              placeholder="Last name"
              value={valuationPayload.lastName}
              onChange={(e) => setValuationPayload({ ...valuationPayload, lastName: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
              required
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Email"
              value={valuationPayload.email}
              onChange={(e) => setValuationPayload({ ...valuationPayload, email: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
              required
            />
            <input
              type="text"
              placeholder="Address"
              value={valuationPayload.address}
              onChange={(e) => setValuationPayload({ ...valuationPayload, address: e.target.value })}
              className="w-full px-3 py-2 border border-border bg-background text-foreground"
              required
            />
          </div>
          <input
            type="text"
            placeholder="Zip code"
            value={valuationPayload.zipCode}
            onChange={(e) => setValuationPayload({ ...valuationPayload, zipCode: e.target.value })}
            className="w-full px-3 py-2 border border-border bg-background text-foreground"
            required
          />
          <button
            type="submit"
            disabled={valuationSubmitting}
            className="px-4 py-2 bg-primary text-primary-foreground rounded disabled:opacity-60"
          >
            {valuationSubmitting ? "Submitting..." : "Request Valuation"}
          </button>
        </form>
        <div className="text-sm text-muted-foreground">
          Status: {valuationStatus ?? "n/a"}
        </div>
        <pre className="bg-muted/40 border border-border rounded p-3 text-xs overflow-auto">
{valuationResponse || "Response will appear here."}
        </pre>
      </section>

      <div className="pt-6">
        <Link
          href="/tools"
          className="inline-flex items-center text-muted-foreground hover:text-foreground text-sm transition-colors"
        >
          <span className="mr-2">&larr;</span> Back to Tools
        </Link>
      </div>
    </div>
  );
}
