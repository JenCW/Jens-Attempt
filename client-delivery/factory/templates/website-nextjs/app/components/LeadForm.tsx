"use client";

import { useState } from "react";

/**
 * Lead form template — Master Website Directive L.3/L.4/L.5 alignment
 * Include projectType, budget, timeline for n8n L.5 qualification.
 * Add honeypot _hp (hidden) and reject server-side if filled.
 */
export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, string> = Object.fromEntries(formData.entries()) as Record<string, string>;
    // Add page URL for L.5 source attribution
    if (typeof window !== "undefined") {
      payload.source = payload.source || window.location.pathname || "/";
      payload.landing_page_url = payload.landing_page_url || window.location.href || "";
    }

    const res = await fetch("/api/lead/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: "contact_form", lead_type: "inquiry", payload }),
    });

    setStatus(res.ok ? "success" : "error");
    if (res.ok) form.reset();
  }

  return (
    <section style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 16 }}>
      <h2 style={{ fontSize: 18, marginBottom: 12 }}>Lead Intake (Template)</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
        <input name="firstName" placeholder="First name" required />
        <input name="lastName" placeholder="Last name" required />
        <input name="email" placeholder="Email" type="email" required />
        <input name="phone" placeholder="Phone" />
        <select name="projectType" required>
          <option value="">What are you looking for?</option>
          <option value="full-infrastructure">Full Growth Infrastructure</option>
          <option value="website-crm">Website + CRM</option>
          <option value="website-only">Website Only</option>
          <option value="exploratory">Exploratory</option>
        </select>
        <select name="budget">
          <option value="">Budget range</option>
          <option value="9.5k-25k">$9.5K – $25K</option>
          <option value="25k-plus">$25K+</option>
          <option value="exploring">Exploring</option>
        </select>
        <select name="timeline">
          <option value="">Timeline</option>
          <option value="30-days">Within 30 days</option>
          <option value="1-3-months">1–3 months</option>
          <option value="6-plus-months">6+ months</option>
          <option value="exploring">Exploring</option>
        </select>
        <textarea name="message" placeholder="Message" />
        {/* Honeypot — hide with CSS, reject server-side if filled */}
        <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
          <input name="_hp" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Submitting…" : "Submit"}
        </button>
        {status === "success" && <div>Submitted.</div>}
        {status === "error" && <div>Something went wrong.</div>}
      </form>
    </section>
  );
}

