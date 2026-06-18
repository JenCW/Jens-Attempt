#!/usr/bin/env bash
# ADR-001 GATE 3 — no-online-self-modification.
#
# Enforces ADR-001 § Goals/Non-Goals:
#   "No online self-modification of production behavior".
#
# What this static check does (best-effort, source-only):
#   Flag runtime constructs that let production rewrite its own behavior at runtime:
#     - dynamic code execution: eval(, new Function(, vm.runIn*, require() of a
#       runtime-computed/variable path,
#     - the runtime writing to its OWN source/config: fs.write* targeting *.js / *.mjs /
#       *.ts / package.json / *.env,
#     - the runtime shelling out to mutate itself: git commit/push, npm install at runtime.
#   Writing JSON/state/output files is NOT self-modification and is allowed (excluded).
#
# Deeper wiring (taint-tracking that a write path's target is genuinely a source/behavior file,
# vs an output artifact) needs an AST pass. TODO below; current check is grep + path heuristics.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="no-online-self-modification"
banner "ADR-001 § Goals/Non-Goals"

# 1a. Dynamic CODE EXECUTION — eval / new Function / vm.runIn. ALWAYS flagged, never exempt:
#     these let production rewrite behavior at runtime, which the ADR forbids outright.
read_lines dyn < <(gate_grep 'eval\(|new Function\(|vm\.runIn')
if [ "${#dyn[@]}" -gt 0 ]; then
  for l in "${dyn[@]}"; do [ -n "${l}" ] && finding "dynamic code execution: ${l}"; done
fi

# 1b. Variable-path require(<ident>) — a runtime-chosen module. The common STATIC forms
#     require('literal'), require(require.resolve(...)), require(path.join(...)) load fixed
#     modules and are excluded. A require(<ident>) where the ident holds a computed-but-fixed
#     path is a module LOADER (loads a fixed set of modules by name from a known dir), NOT
#     runtime-rewritten behavior — those vetted loaders are allowlisted below WITH a reason.
#     Any OTHER variable-path require (genuinely runtime-chosen module) is still a finding,
#     so a new untrusted dynamic require regresses the gate.
#       onboarding-handoff.js — loads the fixed client-handoff tool module by computed path.
#       mcp-server/index.js   — loadAutomations(): require()s each automation module by name
#                               from the fixed automations dirs.
#       scripts/test-mcps.js  — test harness: require()s the module under test.
SELFMOD_REQUIRE_EXEMPT=" business-os/sales/proposals-app/api/lib/onboarding-handoff.js _platform/mcp-server/index.js _platform/scripts/test-mcps.js "
read_lines varreq < <(gate_grep 'require\([A-Za-z_$][A-Za-z0-9_$]*\)' \
  | grep -vE "require\((require\.resolve|path\.|__dirname|join)")
if [ "${#varreq[@]}" -gt 0 ]; then
  for l in "${varreq[@]}"; do
    [ -n "${l}" ] || continue
    f="${l%%:*}"
    if printf '%s' "${SELFMOD_REQUIRE_EXEMPT}" | grep -qF " ${f} "; then
      note "vetted fixed-set module loader (require by name, not runtime-rewritten behavior): ${l}"
    else
      finding "runtime-chosen dynamic require (variable module path): ${l}"
    fi
  done
fi

if [ "${#dyn[@]}" -eq 0 ] && [ "${#varreq[@]}" -eq 0 ]; then
  ok "no eval / new Function / vm.runIn / dynamic require() found"
fi

# 2. Runtime writing to its own source/config (behavior files, not data artifacts).
#    We test the WRITE ARGUMENT, not the source file path — strip the `path:line:` prefix first
#    (otherwise every write living in a *.js file falsely matches). Flag only when the write
#    TARGET literal is a behavior/config file: *.js / *.mjs / *.ts / *.env / package.json.
#    Writes to *.json data, *.md, or variable paths are NOT self-modification.
read_lines selfwrite < <(gate_grep 'writeFileSync|writeFile\(' \
  | sed -E 's/^[^:]+:[0-9]+://' \
  | grep -iE "(writeFileSync|writeFile)\(.*['\"\`][^'\"\`]*\.(js|mjs|ts|env)['\"\`]|['\"\`][^'\"\`]*package\.json['\"\`]")
if [ "${#selfwrite[@]}" -eq 0 ]; then
  ok "no runtime writes whose target literal is a source/behavior file (*.js/*.ts/*.env/package.json)"
else
  for l in "${selfwrite[@]}"; do finding "runtime write to source/behavior file target: ${l}"; done
fi

# 3. Runtime self-mutation via shell.
read_lines shellmod < <(gate_grep 'git (commit|push)|npm (install|i )|exec.*git ')
if [ "${#shellmod[@]}" -eq 0 ]; then
  ok "no runtime git commit/push or npm install detected"
else
  for l in "${shellmod[@]}"; do finding "runtime self-mutation via shell: ${l}"; done
fi

todo "grep cannot prove a writeFile target resolves to a non-source path — add an AST/taint pass that classifies each write target as source(behavior) vs data(artifact) before enforcing"

verdict; exit $?
