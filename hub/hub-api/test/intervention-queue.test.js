import test from "node:test";
import assert from "node:assert/strict";
import { buildUnifiedInterventionQueue } from "../index.js";

test("buildUnifiedInterventionQueue returns stable lane schema", () => {
  const queue = buildUnifiedInterventionQueue({
    lane: "sales",
    requiredAction: "Review leads",
    signal: "2 blocked leads",
    severity: "action",
    sourceStatus: "connected",
    items: [
      {
        id: "sales-blocked-leads",
        priority: "urgent",
        title: "2 blocked leads",
        reason: "Lead A, Lead B",
        nextAction: "Clear blockers",
      },
    ],
  });

  assert.equal(queue.lane, "sales");
  assert.equal(queue.queue, "sales");
  assert.equal(queue.schemaVersion, "2026-04-29");
  assert.equal(queue.health, "at-risk");
  assert.equal(queue.counts.urgentCount, 1);
  assert.equal(queue.counts.atRiskCount, 1);
  assert.equal(queue.nextAction, "Clear blockers");
  assert.equal(queue.items[0].atRisk, true);
  assert.equal(queue.items[0].lane, "sales");
});

test("buildUnifiedInterventionQueue handles degraded input", () => {
  const queue = buildUnifiedInterventionQueue({
    lane: "marketing",
    items: [{ title: "", reason: "", nextAction: "" }],
    requiredAction: "Check queue",
    signal: "",
    severity: "info",
    sourceStatus: "unavailable",
  });

  assert.equal(queue.lane, "marketing");
  assert.equal(queue.items.length, 1);
  assert.equal(queue.items[0].title, "Untitled intervention");
  assert.equal(queue.items[0].reason, "No reason provided");
  assert.equal(queue.items[0].nextAction, "No action needed");
  assert.equal(queue.requiredAction, "Check queue");
});
