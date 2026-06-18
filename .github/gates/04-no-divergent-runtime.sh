#!/usr/bin/env bash
# ADR-001 GATE 4 — no-divergent / per-department / per-tenant runtime.
#
# Enforces ADR-001 § App Boundaries:
#   "One deploy now; the same image may later be redeployed as latency-class-partitioned
#    processes (voice vs. batch) by config — never a divergent codebase or
#    per-department/per-tenant runtime"
# and § Selected Architecture: "Departments, client pillars, and clients are
#   modules + parameters, never separate services."
#
# What this static check does (best-effort, source-only):
#   Count deploy descriptors (render.yaml / Dockerfile) under owned code. The TARGET is
#   ONE runtime + one worker + broker + voice-ingress. A proliferation of per-service /
#   per-department / per-client deploy descriptors is the anti-pattern this gate names.
#   It also flags deploy descriptors whose path encodes a per-tenant/per-client/per-department
#   split (e.g. clients/<x>/render.yaml, factory/.../render.yaml).
#
# This is a DIRECTION gate, not a hard count today — the ADR explicitly says the mesh is
# evolved, not flag-dayed. So in warn-only mode it reports the current deploy surface as
# signal toward consolidation. TODO marks the enforcing threshold.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="no-divergent-per-tenant-runtime"
banner "ADR-001 § App Boundaries + § Selected Architecture"

# Allowed target runtimes per ADR § Deployment Model.
ALLOWED_RE='/runtime|/worker|/broker|/voice-ingress|mcp-server'

read_lines deploys < <( \
  { find "${SCAN_DIRS[@]}" client-delivery clients -type f \( -name 'render.yaml' -o -name 'render.yml' -o -name 'Dockerfile' \) 2>/dev/null; } \
  | grep -vE "${EXCLUDE_RE}" | sort -u )

note "deploy descriptors found: ${#deploys[@]} (target end-state: runtime + worker + broker + voice-ingress)"

for d in "${deploys[@]}"; do
  if echo "${d}" | grep -qE "${ALLOWED_RE}"; then
    ok "deploy descriptor maps to an allowed target runtime: ${d}"
  elif echo "${d}" | grep -qiE 'clients/|/client-os/|factory/|per-tenant|department'; then
    finding "per-client/per-department/per-tenant deploy descriptor (modules must be parameters, not deploys): ${d}"
  else
    finding "separate-service deploy descriptor outside the target runtime set (consolidate into one runtime+modules): ${d}"
  fi
done

# A divergent codebase smell: more than one independent service entrypoint that should be a module.
todo "set the enforcing threshold once the runtime/worker/broker/voice-ingress consolidation lands — until then this gate reports the per-service deploy surface as consolidation signal, not a hard fail"

verdict; exit $?
