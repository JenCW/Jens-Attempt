#!/usr/bin/env node
/**
 * Shared CDF workspace validator.
 * Called by each workspace's validators/validate.js with its phase ID.
 *
 * Checks:
 *  1. Required workspace root files exist (directive.md, skill.md, README.md)
 *  2. writeback/ dir and writeback/README.md exist
 *  3. Each milestone directory (from milestones/manifest.json) exists
 *  4. Each milestone directory has a README.md
 *
 * Exit 0 = all pass. Exit 1 = one or more failures.
 */

const fs = require('fs');
const path = require('path');

/**
 * @param {string} workspaceDir  Absolute path to the workspace root (e.g. workspaces/onboarding)
 * @param {string} phaseId       Phase ID as it appears in milestones/manifest.json (e.g. "onboarding")
 *                               Pass null/undefined to skip milestone directory checks.
 */
function validateWorkspace(workspaceDir, phaseId) {
  const passes = [];
  const failures = [];

  function check(label, condition) {
    if (condition) {
      passes.push(`  PASS: ${label}`);
    } else {
      failures.push(`  FAIL: ${label}`);
    }
  }

  function exists(relPath) {
    return fs.existsSync(path.join(workspaceDir, relPath));
  }

  // 1. Required workspace root files
  check('directive.md exists', exists('directive.md'));
  check('skill.md exists', exists('skill.md'));
  check('README.md exists', exists('README.md'));

  // 2. Writeback directory
  check('writeback/ dir exists', exists('writeback'));
  check('writeback/README.md exists', exists('writeback/README.md'));

  // 3. Milestone directories (if phase provided)
  if (phaseId) {
    const manifestPath = path.resolve(workspaceDir, '../../milestones/manifest.json');
    if (!fs.existsSync(manifestPath)) {
      failures.push('  FAIL: milestones/manifest.json not found');
    } else {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const phase = manifest.phases.find(p => p.id === phaseId);

      if (!phase) {
        failures.push(`  FAIL: phase "${phaseId}" not found in milestones/manifest.json`);
      } else {
        for (const milestone of phase.milestones) {
          // Milestone dir name = the part after "cdf.{namespace}."
          // The namespace in the milestone ID may differ from the phase ID
          // (e.g. phase "brand-os" uses milestone IDs like "cdf.brand.*",
          //  phase "website" uses "cdf.web.*", etc.)
          // Derive by stripping everything up to and including the second dot.
          const secondDot = milestone.id.indexOf('.', milestone.id.indexOf('.') + 1);
          const dirName = secondDot !== -1 ? milestone.id.slice(secondDot + 1) : milestone.id;

          check(`milestone dir "${dirName}" exists`, exists(dirName));
          check(`milestone "${dirName}/README.md" exists`, exists(path.join(dirName, 'README.md')));
        }
      }
    }
  }

  // Report
  const workspaceName = path.basename(workspaceDir);
  const total = passes.length + failures.length;
  const passCount = passes.length;
  const failCount = failures.length;

  if (failures.length === 0) {
    console.log(`PASS: validators (${workspaceName}) — ${passCount}/${total} checks passed`);
    passes.forEach(p => console.log(p));
    process.exit(0);
  } else {
    console.error(`FAIL: validators (${workspaceName}) — ${failCount} of ${total} checks failed`);
    passes.forEach(p => console.log(p));
    failures.forEach(f => console.error(f));
    process.exit(1);
  }
}

module.exports = { validateWorkspace };
