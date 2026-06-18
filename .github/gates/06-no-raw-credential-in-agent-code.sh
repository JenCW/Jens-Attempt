#!/usr/bin/env bash
# ADR-001 GATE 6 — no-raw-credential-in-agent-code.
#
# Enforces ADR-001 § Repo Strategy:
#   "agent/workflow code holds no raw vendor credential (build-time failure); thin per-vendor
#    adapter packages may import SDKs but obtain scoped creds from the broker"
# and § Security Boundaries (Target):
#   "the broker holds all keys ... no raw credential in agent/workflow code (build-enforced)".
#
# What this static check does (best-effort, source-only):
#   In agent/workflow code (business-os/** and hub/**), flag any direct read of a RAW VENDOR
#   credential from env or any hardcoded secret literal. Creds must come from the broker, not
#   process.env.<VENDOR>_KEY in the workflow. Specifically flagged:
#     - process.env.<VENDOR>_(API_KEY|KEY|TOKEN|SECRET|PAT|AUTH_TOKEN|ACCOUNT_SID)
#       for known vendors (Stripe, Airtable, Anthropic, Instantly, Apify, Retell, Resend,
#       Twilio, OpenAI, SendGrid, Voyage, Serp, HeyGen, Gmail, ElevenLabs),
#     - hardcoded secret-shaped literals (sk_live_, sk_test_, pat..., key-..., re_, AC<sid>).
#   The broker service (_platform/broker/**) is EXEMPT — it is the legitimate key custodian.
#   _platform/** runtime is reported separately (it is mid-cutover to the broker per ADR Phase 2).
#
# Deeper wiring (distinguishing a genuine credential read from a presence-check boolean, and
# allowing thin broker-backed adapters) needs an allowlist + AST. TODO below.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="no-raw-credential-in-agent-code"
banner "ADR-001 § Repo Strategy + § Security Boundaries"

VENDOR='ANTHROPIC|CLAUDE|STRIPE|AIRTABLE|INSTANTLY|APIFY|RETELL|RESEND|TWILIO|OPENAI|SENDGRID|SENDGRID|VOYAGE|SERP|SERPAPI|HEYGEN|GMAIL|ELEVEN|FRED'
CRED_SUFFIX='API_KEY|_KEY|TOKEN|SECRET|PAT|AUTH_TOKEN|ACCOUNT_SID|PERSONAL_ACCESS_TOKEN'

# Agent/workflow code only — per ADR these must hold ZERO raw creds.
AGENT_DIRS=(business-os hub)

agent_grep() {
  grep -rEn "$1" --include='*.js' "${AGENT_DIRS[@]}" 2>/dev/null \
    | grep -vE "${EXCLUDE_RE}"
}

# 1. Raw vendor env credential reads in agent/workflow code.
read_lines envreads < <(agent_grep "process\.env\.(${VENDOR})[A-Z_]*(${CRED_SUFFIX})")
if [ "${#envreads[@]}" -eq 0 ]; then
  ok "no raw vendor credential reads from process.env in agent/workflow code"
else
  for l in "${envreads[@]}"; do finding "raw vendor credential in agent code (must come from broker): ${l}"; done
fi

# 2. Hardcoded secret-shaped literals anywhere in owned source.
#    Patterns are anchored to real vendor secret shapes to avoid false positives on
#    identifiers like `patchRecord` / `pathToFileURL`:
#      Stripe sk_live_/sk_test_, Stripe whsec_, Airtable PAT (pat<14>.<long>),
#      AWS AKIA, Anthropic sk-ant-, Resend re_<24>.
read_lines literals < <(gate_grep 'sk_live_[A-Za-z0-9]{8}|sk_test_[A-Za-z0-9]{8}|whsec_[A-Za-z0-9]{8}|\bpat[A-Za-z0-9]{14}\.[A-Za-z0-9]{16}|AKIA[0-9A-Z]{16}|sk-ant-[A-Za-z0-9]|\bre_[A-Za-z0-9]{20}')
if [ "${#literals[@]}" -eq 0 ]; then
  ok "no hardcoded secret-shaped literals found in owned source"
else
  for l in "${literals[@]}"; do finding "hardcoded secret-shaped literal: ${l}"; done
fi

todo "treat presence-check booleans (toBool(process.env.X)) separately from real credential consumption, and allowlist thin broker-backed vendor adapters once the broker front-door cutover (ADR Phase 2) is complete"

verdict; exit $?
