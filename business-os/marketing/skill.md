# Marketing Skill

Workspace: `business-os/marketing/`
Inherits governance from: `foundation/`

## What This Skill Does
Executes branded+flow's marketing operations: content strategy, outreach, social media, and competitive analysis.

## When to Invoke
When a marketing task is queued or a signal triggers a marketing action.

## Steps
1. Load context: `_platform/foundation/operating-contract.md` + `_platform/foundation/identity/` + `business-os/marketing/directive.md`
2. Load market signals: `3-intel/marketing-intel/`
3. Execute the relevant skill from `skills/`
4. Run validators before writing output
5. Write output to `hub/outputs/company/marketing/`
6. Run writeback loop

## Validators
Run all checks in `validators/` before marking done.

## Writeback
On completion, run `writeback/` loop to improve directive or skill.
