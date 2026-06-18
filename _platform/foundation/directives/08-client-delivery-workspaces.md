# Directive: Workspaces — Per-Phase + Per-Client Operating Spaces

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** Defines the shape and rules for every workspace where client delivery work happens — per-phase templates, per-client folders, and the conventions that keep one client's work from touching another's.

---

## Outcome

Every piece of delivery work happens in a clearly scoped folder. The right inputs are there when the agent starts. The outputs land in the right place. No client's files ever get touched by work happening for a different client. An agent can be handed a client slug and a phase name, open the correct folder, and start working — no guesswork, no searching, no cross-contamination.

---

## Inputs

A workspace is a folder. Every workspace contains these five things:

1. **README.md** — what this workspace is for, what phase it covers, what the expected outputs are, and any client-specific exceptions.
2. **Identity file** — the facts that stay true across the whole engagement: client name, slug, pricing tier (TBD — pending Jen's market research), key contacts, brand voice notes if Brand Build is complete.
3. **Schemas** — the field definitions, content structures, or data shapes relevant to this phase. Intake has an intake schema. Brand Build has a brand output schema. An agent should never guess what format an output should be in.
4. **Current artifacts** — the actual working files for this phase: drafts, approved versions, research notes, exported configs. These are the files the agent reads and writes.
5. **Output directory (`/output`)** — the single place where finished deliverables land. Validators and Jen review what is in `/output`. Work-in-progress stays in the workspace root or in a `/drafts` subfolder. Nothing ships from a drafts folder.

---

## Outputs

Work done inside a workspace produces two kinds of output:

- **Deliverables** — finished files that land in `clients/<slug>/<phase>/output/`. These are the things that get reviewed, approved, and handed to the client or the next phase.
- **Artifacts** — intermediate files (research notes, brand discovery transcripts, interview outputs) that live in the workspace root or `/artifacts`. They are inputs for later phases, not deliverables.

When a phase completes, the output folder should contain everything needed to brief the next phase. No output means the phase is not done.

---

## Folder structure

```
clients/
  <slug>/
    README.md                  (top-level identity file for this client)
    intake/
      README.md
      identity.md
      schemas/
      output/
    brand-build/
      README.md
      artifacts/
      schemas/
      output/
    install/
      README.md
      artifacts/
      schemas/
      output/
    retainer-month-1/
      README.md
      artifacts/
      output/
    retainer-month-N/          (cloned from retainer-month-1 template when month starts)
      README.md
      artifacts/
      output/
```

Per-phase templates live in `client-delivery/_templates/<phase>/`. When a phase starts for a real client, clone the relevant template folder into `clients/<slug>/`. Do not modify the template directly — the template is the master copy.

---

## Boundary conditions

- An agent working on `clients/acme-builders/` must never read or write files under any other `clients/<slug>/` folder.
- An agent working on `intake` must not write into `brand-build/output/` or any downstream phase. Work flows forward only, and only when a phase is explicitly started.
- Cloning a phase template into a client folder requires Jen's explicit yes. You can draft the scaffolding and show her the plan, but do not create the folder until she approves.
- If a client needs a rule that differs from the default (different output format, extra review gate, phase skipped), that exception lives in the client's top-level `README.md` — it does not change the template.
- No agent writes to `clients/<slug>/` except through an approved executor or with Jen's explicit approval. The client folder is an output target, not a sandbox.

---

## Verification

A workspace is correctly set up when:

1. The folder exists at `clients/<slug>/<phase>/`.
2. A `README.md` is present and names the client, phase, and expected outputs.
3. An `output/` directory exists (even if empty).
4. The phase schema file is present in `schemas/` if this phase has structured outputs.
5. No files from another client's slug appear anywhere in the folder tree.

After any agent writes to a workspace, confirm the output file landed in `output/` and that no writes occurred outside the correct `clients/<slug>/` path.

---

## Related skills

- Intake skill (when built) — governs how to fill an intake workspace from a new client questionnaire
- Brand Build skill — governs how brand output artifacts are structured and validated before moving to install

---

## Learnings

_(Append edge cases and resolutions here as they occur.)_
