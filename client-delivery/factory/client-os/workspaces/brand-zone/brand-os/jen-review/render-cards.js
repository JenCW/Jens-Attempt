#!/usr/bin/env node
// Static HTML renderer for direction cards. Reads
// clients/{client_id}/brand/direction-cards.json and emits a single HTML file
// at clients/{client_id}/brand/direction-review.html. No framework, no build
// step — a plain file Jen opens locally.
//
// Usage:
//   node client-delivery/factory/workspaces/brand-os/jen-review/render-cards.js <client_id>
//
// This is v1 review surface. A Hub UI comes later.

const fs = require('fs');
const path = require('path');

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderField(label, value) {
  if (value == null || value === '') return '';
  const body =
    typeof value === 'string'
      ? `<p>${escapeHtml(value)}</p>`
      : `<pre>${escapeHtml(JSON.stringify(value, null, 2))}</pre>`;
  return `<div class="field"><h4>${escapeHtml(label)}</h4>${body}</div>`;
}

function renderCard(card) {
  return `
  <article class="card" id="${escapeHtml(card.id)}">
    <header>
      <div class="card-id">${escapeHtml(card.id)}</div>
      <h2>${escapeHtml(card.concept_name || '(unnamed concept)')}</h2>
      <div class="meta">
        <span><strong>Archetype:</strong> ${escapeHtml(card.archetype_meta?.name || card.archetype || '—')}</span>
        <span><strong>Reference set:</strong> ${escapeHtml(card.reference_set_meta?.name || card.reference_set || '—')}</span>
      </div>
    </header>
    <section>
      ${renderField('Strategic thesis', card.strategic_thesis)}
      ${renderField('Emotional tone', card.emotional_tone)}
      ${renderField('Visual territory', card.visual_territory)}
      ${renderField('Website direction', card.website_direction)}
      ${renderField('Logo direction', card.logo_direction)}
      ${renderField('Typography direction', card.typography_direction)}
      ${renderField('Color / material cues', card.color_material_cues)}
      ${renderField('Sample tagline / narrative', card.sample_tagline_or_narrative)}
      ${renderField('Why it fits this builder', card.why_it_fits_this_builder)}
      ${renderField('Why it stands out in market', card.why_it_stands_out_in_market)}
      ${renderField('Who this wins', card.who_this_wins)}
      ${renderField('Who this loses', card.who_this_loses)}
    </section>
    <footer>
      <div class="review-slot">
        <strong>Review:</strong>
        <label><input type="checkbox"> hits</label>
        <label><input type="checkbox"> push</label>
        <label><input type="checkbox"> kill</label>
        <label>combine with: <input type="text" placeholder="dir-00X" size="8"></label>
        <div><textarea placeholder="notes..." rows="2" cols="60"></textarea></div>
      </div>
    </footer>
  </article>`;
}

function renderHtml(batch) {
  const cards = (batch.cards || []).map(renderCard).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Brand OS — direction review (${escapeHtml(batch.client_id || 'unknown')})</title>
  <style>
    :root {
      --canvas: #F5F0E8;
      --ink: #1C1C1A;
      --rule: rgba(28,28,26,0.12);
      --muted: rgba(28,28,26,0.6);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 48px 32px;
      background: var(--canvas); color: var(--ink);
      font-family: 'Plus Jakarta Sans', -apple-system, system-ui, sans-serif;
      line-height: 1.55;
    }
    main { max-width: 960px; margin: 0 auto; }
    h1 { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 500; font-size: 42px; margin: 0 0 8px; }
    .top-meta { color: var(--muted); font-size: 13px; margin-bottom: 40px; }
    .card { border-top: 1px solid var(--rule); padding: 32px 0; margin: 0; }
    .card-id { color: var(--muted); font-size: 12px; letter-spacing: 0.05em; text-transform: uppercase; }
    .card h2 { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 500; font-size: 28px; margin: 4px 0 12px; }
    .meta { color: var(--muted); font-size: 13px; display: flex; gap: 24px; flex-wrap: wrap; margin-bottom: 24px; }
    .field { margin: 20px 0; }
    .field h4 { margin: 0 0 6px; font-size: 12px; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
    .field p { margin: 0; font-size: 16px; }
    .field pre { background: rgba(28,28,26,0.04); padding: 12px; border-radius: 4px; font-size: 13px; overflow-x: auto; white-space: pre-wrap; }
    .review-slot {
      background: rgba(28,28,26,0.04);
      padding: 16px 20px;
      border-radius: 4px;
      margin-top: 24px;
      display: flex; gap: 16px; flex-wrap: wrap; align-items: center;
    }
    .review-slot textarea { width: 100%; border: 1px solid var(--rule); border-radius: 4px; padding: 8px; font-family: inherit; font-size: 13px; }
    label { font-size: 14px; }
    footer.page-footer { margin-top: 64px; color: var(--muted); font-size: 12px; border-top: 1px solid var(--rule); padding-top: 24px; }
  </style>
</head>
<body>
<main>
  <h1>Direction Review</h1>
  <div class="top-meta">
    Client: <strong>${escapeHtml(batch.client_id || 'unknown')}</strong>
    · Round ${escapeHtml(String(batch.regeneration_round || 1))}
    · Scaffolded ${escapeHtml(batch.scaffolded_at || '')}
    · ${(batch.cards || []).length} cards
  </div>
  ${cards || '<p>No cards to review yet.</p>'}
  <footer class="page-footer">
    This is a review slate, not the source of truth. Record your actions via
    <code>jen-review/tools/record-review.js</code> — the checkboxes here are just for your notes.
  </footer>
</main>
</body>
</html>`;
}

function main() {
  const clientId = process.argv[2];
  if (!clientId) {
    process.stderr.write('usage: render-cards.js <client_id>\n');
    process.exit(2);
  }
  const PROJECT_ROOT = process.env.PROJECT_ROOT || process.cwd();
  const cardsPath = path.join(PROJECT_ROOT, 'clients', clientId, 'brand', 'direction-cards.json');
  if (!fs.existsSync(cardsPath)) {
    process.stderr.write(`no direction-cards.json at ${cardsPath}\n`);
    process.exit(1);
  }
  const batch = JSON.parse(fs.readFileSync(cardsPath, 'utf8'));
  const html = renderHtml(batch);
  const outPath = path.join(PROJECT_ROOT, 'clients', clientId, 'brand', 'direction-review.html');
  fs.writeFileSync(outPath, html);
  process.stdout.write(`wrote ${outPath}\n`);
}

if (require.main === module) main();

module.exports = { renderHtml, renderCard };
