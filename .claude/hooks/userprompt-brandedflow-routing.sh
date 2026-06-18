#!/bin/bash
# UserPromptSubmit hook — brandedflow vocabulary router.
# Reads user prompt from JSON on stdin. If it mentions a department or product
# module, injects routing context so Claude reaches for the right agent or
# directive instead of generic Claude Code patterns.

set -euo pipefail

INPUT_JSON=""
if [ ! -t 0 ]; then
  INPUT_JSON=$(cat)
fi

PROMPT=$(echo "$INPUT_JSON" | jq -r '.prompt // empty' 2>/dev/null || echo "")
[ -z "$PROMPT" ] && exit 0

# lowercase once for matching
LOWER=$(echo "$PROMPT" | tr '[:upper:]' '[:lower:]')

ROUTES=()
add_route() { ROUTES+=("$1"); }

# departments (business-os/)
if echo "$LOWER" | grep -qE '\b(sales|cold[- ]?email|prospect|lead radar|outreach|builder lead)\b'; then
  add_route "sales → business-os/sales/run.js (department agent) + business-os/sales/CONTEXT.md"
fi
if echo "$LOWER" | grep -qE '\b(marketing|post|content|social|blog|newsletter|email campaign)\b'; then
  add_route "marketing → business-os/marketing/run.js + business-os/marketing/CONTEXT.md"
fi
if echo "$LOWER" | grep -qE '\b(finance|stripe|revenue|invoice|payment|charge|subscription|mrr)\b'; then
  add_route "finance → business-os/finance/run.js + business-os/finance/CONTEXT.md"
fi
if echo "$LOWER" | grep -qE '\b(operations|ops|render|n8n|service health|deploy health|infra)\b'; then
  add_route "operations → business-os/operations/run.js + business-os/operations/CONTEXT.md"
fi
if echo "$LOWER" | grep -qE '\b(administration|admin|inbox|phone|voicemail|outlook|twilio call)\b'; then
  add_route "administration → business-os/administration/run.js + business-os/administration/CONTEXT.md"
fi

# product modules (client-delivery/)
if echo "$LOWER" | grep -qE '\b(brand build|brand guide|icp|niche|differentiator|website build)\b'; then
  add_route "Brand Build module → client-delivery/factory + per-client clients/<slug>/"
fi
if echo "$LOWER" | grep -qE '\b(contact core|crm|sub(contractor)?s?|partner contact)\b'; then
  add_route "Contact Core module → client-delivery/factory (CRM zone)"
fi
if echo "$LOWER" | grep -qE '\b(field[ -]?flow|superintendent|voice note|change order|jobsite update)\b'; then
  add_route "Field Flow module → client-delivery/factory (Field Flow zone)"
fi
if echo "$LOWER" | grep -qE '\b(legacy[ -]?loop|referral program|birthday email|maintenance reminder|milestone email)\b'; then
  add_route "Legacy Loop module → client-delivery/factory (Legacy Loop zone)"
fi

# DOE references
if echo "$LOWER" | grep -qE '\b(directive|doe|aios|orchestrat|executor|self[- ]anneal)\b'; then
  add_route "DOE / AIOS framing → _platform/foundation/directives/ (01-aios, 03-business-os, 04-client-delivery-factory, 07-agentic-ai)"
fi

# memory / BF-Signal
if echo "$LOWER" | grep -qE '\b(bf[- ]?signal|memory|lesson|session wrap|open thread)\b'; then
  add_route "BF-Signal → bf-context-stream.onrender.com (public GET; writes need x-bf-api-key)"
fi

# hub
if echo "$LOWER" | grep -qE '\b(hub|operator dashboard|queue page|status surface)\b'; then
  add_route "Hub → hub/app (Vite/React) + hub/hub-api (Render). Status outputs at hub/outputs/company/<dept>/status.json"
fi

[ ${#ROUTES[@]} -eq 0 ] && exit 0

# emit visible banner so Jen can see hook fired
echo "━━━ BRANDEDFLOW ROUTING (${#ROUTES[@]}) ━━━"
for r in "${ROUTES[@]}"; do
  echo "• $r"
done
echo "━━━ END ROUTING ━━━"
