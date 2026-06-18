#!/usr/bin/env node
import assert from 'node:assert/strict';

const API_BASE = process.env.MARKETING_AGENT_API_BASE || 'http://127.0.0.1:4002';
const FIXTURE_MODE = String(process.env.MARKETING_USE_FIXTURES || '').toLowerCase() === 'true';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  return { ok: res.ok, status: res.status, body };
}

function byPlatform(items) {
  const map = new Map();
  for (const item of items) {
    if (!map.has(item.platform)) map.set(item.platform, []);
    map.get(item.platform).push(item);
  }
  return map;
}

async function run() {
  console.log(`E2E start: ${new Date().toISOString()}`);
  console.log(`API base: ${API_BASE}`);
  console.log(`Fixture mode: ${FIXTURE_MODE}`);

  const plan = { linkedin: 1, instagram: 1, facebook: 1, blog: 1 };
  const expectedScaledPlan = {
    linkedin: plan.linkedin * 4,
    instagram: plan.instagram * 4,
    facebook: plan.facebook * 4,
    blog: plan.blog * 4,
  };
  const weekly = await apiFetch('/workflow/weekly/run', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  });
  assert.equal(weekly.ok, true, `weekly run failed: ${weekly.status} ${JSON.stringify(weekly.body)}`);
  assert.equal(weekly.body.ok, true, 'weekly response missing ok=true');
  assert.deepEqual(weekly.body.plan, expectedScaledPlan, 'plan mismatch in weekly response');

  const queueInitial = await apiFetch('/queue?status=pending,approved-pending-publish,publish-blocked,published');
  assert.equal(queueInitial.ok, true, 'queue read failed after weekly run');

  const createdIds = new Set((weekly.body.posts || []).map((p) => p.id));
  const runQueue = (queueInitial.body.queue || []).filter((item) => createdIds.has(item.id));
  const expectedDraftCount = Object.values(expectedScaledPlan).reduce((sum, value) => sum + value, 0);
  assert.equal(
    runQueue.length,
    expectedDraftCount,
    `expected ${expectedDraftCount} newly-created queue items, found ${runQueue.length}`
  );

  const grouped = byPlatform(runQueue);
  for (const platform of ['linkedin', 'instagram', 'facebook', 'blog']) {
    assert.ok(grouped.get(platform)?.length, `missing ${platform} draft in queue`);
  }

  const selected = {
    linkedin: grouped.get('linkedin')[0],
    instagram: grouped.get('instagram')[0],
    facebook: grouped.get('facebook')[0],
    blog: grouped.get('blog')[0],
  };

  for (const item of Object.values(selected)) {
    const approve = await apiFetch(`/queue/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ action: 'approve' }),
    });
    assert.equal(approve.ok, true, `approve failed for ${item.platform}: ${approve.status}`);
    assert.equal(approve.body.status, 'approved-pending-publish', `approve state mismatch for ${item.platform}`);
  }

  for (const platform of ['linkedin', 'instagram', 'facebook']) {
    const blocked = await apiFetch(`/queue/${selected[platform].id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ confirmManualPublish: false }),
    });
    assert.equal(blocked.status, 409, `${platform} publish should be blocked without manual confirmation`);
    assert.equal(blocked.body.blocked, true, `${platform} publish did not report blocked=true`);
    assert.ok(blocked.body.reason, `${platform} blocked reason missing`);
  }

  const blogPublish = await apiFetch(`/queue/${selected.blog.id}/publish`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
  assert.equal(blogPublish.ok, true, `blog publish failed: ${blogPublish.status}`);
  assert.equal(blogPublish.body.published, true, 'blog publish did not report published=true');

  const status = await apiFetch('/workflow/status');
  assert.equal(status.ok, true, 'workflow status read failed');

  const workflowLog = await apiFetch('/workflow/log');
  assert.equal(workflowLog.ok, true, 'workflow log read failed');
  assert.ok(Array.isArray(workflowLog.body.runs), 'workflow log has invalid shape');
  assert.ok(workflowLog.body.runs.length > 0, 'workflow log has no entries');

  const summary = {
    ok: true,
    checkedAt: new Date().toISOString(),
    fixtureMode: FIXTURE_MODE,
    requestedPlan: plan,
    effectivePlan: expectedScaledPlan,
    generated: weekly.body.generated,
    queueSize: runQueue.length,
    finalQueue: status.body.queue,
    lastRunType: status.body.lastRunType,
    lastAction: status.body.lastAction,
  };

  console.log(JSON.stringify(summary, null, 2));
}

run().catch((err) => {
  console.error('E2E verification failed:', err.message);
  process.exit(1);
});
