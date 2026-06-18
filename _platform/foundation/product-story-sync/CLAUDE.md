# CLAUDE.md — Product Story Sync

This workspace operates under the root `CLAUDE.md` at repo root. Read that first.

**What this workspace is:** the owner that keeps the product story identical across every canonical file. When *what branded+Flow sells* — or *who it sells to* — changes, this workspace updates every file on the watched list so nothing drifts. It exists because the `/bootstrap` orientation (served to every external AI tool) silently fell out of date when the product locked to the 5-pillar bundle and no one owned the sync.

Directive (canonical, the rules): `../directives/09-product-story-sync.md`
Skill (the how): `skill.md`
Agents: `orchestrator-agent.md`, `executor-agent.md`, `validator-agent.md`
Reports: `ogevu-reports/`
Full workspace rules: `_platform/foundation/directives/05-workspaces.md`
OGEVU runtime: `_platform/foundation/directives/00-ogevu.md`

## Local override

- The directive lives in `_platform/foundation/directives/09-product-story-sync.md` (the cross-cutting governance home), **NOT duplicated here.** The local `directive.md` is a pointer only — do not copy the rules in, or this workspace becomes the next thing that drifts.
