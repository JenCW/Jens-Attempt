#!/usr/bin/env bash
# ADR-001 GATE 2 — never-autonomous assertion.
#
# Enforces ADR-001 § Agent Boundaries (Target):
#   "Do (executor ...) -> Check (validator ... approval-routing ...);
#    action-bound, single-use, broker-verified approval tokens"
# and § Non-Goals: "no autonomous high-risk actions before evidence".
#
# What this static check does (best-effort, source-only):
#   Find call sites that perform an IRREVERSIBLE / EXTERNAL action
#   (send email/SMS, add-to-campaign, charge/refund via Stripe, place a call)
#   and flag any that sit in a file with NO nearby approval gate
#   (no reference to an approval token / approved-state / approval queue).
#   The point is structural: an external action path must pass through a Check/approval,
#   never fire autonomously.
#
# Deeper wiring (proving the token is action-bound + single-use + broker-verified, and
# that Plan/Do/Check are on separate trust boundaries) needs the runtime to exist. TODO below.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="never-autonomous-assertion"
banner "ADR-001 § Agent Boundaries + § Non-Goals"

# External/irreversible action signatures.
# NOTE: `.messages.create` is the Twilio SMS-send SDK shape — but it is ALSO Anthropic's
# LLM call (`anthropic.messages.create`), which is an inbound model call, NOT an external/
# irreversible action. We strip the Anthropic form below so LLM calls don't false-positive;
# a real Twilio `client.messages.create` send (no `anthropic.` prefix) is still caught.
ACTION_RE='addLeadToCampaign|sendEmail|sendSms|sendSMS|sendMessage|stripe\.(charges|paymentIntents|refunds|checkout)|createCall|placeCall|\.messages\.create|campaigns/.*\bPOST'

# Approval / human-gate signals that, if present in the same file, satisfy the gate.
APPROVAL_RE='approval|approved|approvalToken|approval_token|approvalQueue|approval_queue|intakeLive|requireApproval|HUB_WRITE_KEYS|pendingApproval'

read_lines hits < <(gate_grep "${ACTION_RE}" | grep -vE 'anthropic\.messages\.create' | cut -d: -f1 | sort -u)

if [ "${#hits[@]}" -eq 0 ]; then
  note "no external/irreversible action call sites matched the signature set"
  todo "signature list is heuristic — extend ACTION_RE as new vendor send/charge/call paths land"
  verdict; exit $?
fi

for f in "${hits[@]}"; do
  if grep -qEi "${APPROVAL_RE}" "${f}" 2>/dev/null; then
    ok "${f}: external action present, approval/gate reference present in same file"
  else
    finding "${f}: external/irreversible action with NO approval-token / approval-gate reference in file"
  fi
done

todo "file-level proximity is a weak proxy — wire the real Check stage: prove every Do-executor external call consumes an action-bound, single-use, broker-verified approval token issued on a separate trust boundary (ADR § Agent Boundaries)"

verdict; exit $?
