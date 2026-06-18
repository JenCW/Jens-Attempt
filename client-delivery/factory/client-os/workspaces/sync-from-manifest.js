#!/usr/bin/env node
/**
 * Regenerate per-milestone workspace READMEs from milestones/manifest.json
 * Run from repo root: node client-delivery/factory/workspaces/sync-from-manifest.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', '..', 'milestones', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

function milestoneSlug(id) {
  const parts = id.split('.');
  return parts.slice(2).join('-');
}

for (const phase of manifest.phases) {
  for (const ms of phase.milestones) {
    const slug = milestoneSlug(ms.id);
    // Honor optional zone wrapper. When phase.zone is null/missing, fall back
    // to the flat layout (no zone folder).
    const segments = phase.zone
      ? [__dirname, phase.zone, phase.id, slug]
      : [__dirname, phase.id, slug];
    const dir = path.join(...segments);
    fs.mkdirSync(dir, { recursive: true });

    // README sits at workspaces/<zone>/<phase>/<slug>/ when zone is set
    // (one extra level deep) or workspaces/<phase>/<slug>/ when not.
    const upsToFactory = phase.zone ? '../../../../../' : '../../../../';
    const artifactsLink = `${upsToFactory}ARTIFACTS.md`;
    const manifestLink = `${upsToFactory}milestones/manifest.json`;

    let implBlock;
    if (ms.workspace_id) {
      implBlock = `+ **Factory workspace id:** \`${ms.workspace_id}\` (see \`workspaces/manifest.json\`).\n+ **Implementation / skill slot:** \`${phase.skill_slot}\`\n`;
    } else if (phase.skill_slot) {
      implBlock = `+ **Implementation / skill slot:** \`${phase.skill_slot}\`\n`;
    } else {
      implBlock = '+ **Implementation:** assign an owning module; until then no locked skill slot.\n';
    }

    const kind = ms.artifact_kind || 'flexible';
    const body = `# Milestone workspace: \`${ms.id}\`

**Phase:** ${phase.title} (\`${phase.id}\`)

**Title:** ${ms.title}

**Hardening:** \`${ms.hardening}\`

**Artifact kind:** \`${kind}\` — read [\`${artifactsLink}\`](${artifactsLink}).

**Default breadcrumb (\`outputs\` in manifest):** \`${ms.outputs}\`

## Where to work

${implBlock}+ **Milestone registry (machine):** [\`${manifestLink}\`](${manifestLink})

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.
`;

    fs.writeFileSync(path.join(dir, 'README.md'), body, 'utf8');
  }
}

console.log('Wrote milestone workspace READMEs under client-delivery/factory/client-os/workspaces/{zone}/{phase}/{slug}/');
