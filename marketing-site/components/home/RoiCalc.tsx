"use client";

import { useState } from "react";

/**
 * RoiCalc — "what could this recover for you?" (mirrors the opsbynoell
 * estimator). All math runs on the visitor's own inputs; the one assumption
 * (you'd win 1 in 10 of the callers you're missing) is stated on screen.
 * No invented data.
 */
const CLOSE_RATE = 0.1; // stated on screen — keep the copy in sync
const WEEKS_PER_MONTH = 4.33;

function fmt(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export function RoiCalc() {
  const [missed, setMissed] = useState(5);
  const [ticket, setTicket] = useState(25000);

  const atRisk = Math.round(missed * WEEKS_PER_MONTH * ticket * CLOSE_RATE);

  return (
    <div className="roi" data-roi>
      <div className="roi-head">
        <p className="ss-label">What could this recover for you?</p>
      </div>
      <div className="roi-grid">
        <label className="roi-field">
          <span className="roi-field-label">
            Missed calls per week <strong>{missed}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={30}
            step={1}
            value={missed}
            onChange={(e) => setMissed(Number(e.target.value))}
            aria-label="Missed calls per week"
          />
        </label>
        <label className="roi-field">
          <span className="roi-field-label">
            Average job value <strong>${fmt(ticket)}</strong>
          </span>
          <input
            type="range"
            min={2000}
            max={150000}
            step={1000}
            value={ticket}
            onChange={(e) => setTicket(Number(e.target.value))}
            aria-label="Average job value in dollars"
          />
        </label>
      </div>
      <div className="roi-result">
        <p className="roi-result-label">
          Revenue you&apos;re leaving on the table
        </p>
        <p className="roi-amount" aria-live="polite">
          ${fmt(atRisk)}
          <span className="roi-amount-unit"> /month</span>
        </p>
        <p className="roi-note">
          Your numbers, one conservative assumption: you&apos;d win just 1 in 10
          of the callers you&apos;re missing today. Most owners we talk to say
          it&apos;s worse than that.
        </p>
      </div>
    </div>
  );
}
