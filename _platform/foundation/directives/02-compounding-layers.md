# Directive: Compounding Layers — How the System Gets Smarter

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** How and when the system writes durable lessons back to memory and updates directives — signal-triggered, not after every task.

---

## Outcome

The system gets better from real friction, not from ceremony. Every recurring mistake or client kickback that gets captured means the next time that situation comes up, the answer is already in context. Over time, fewer things have to be re-figured out, fewer drafts go through three rounds for the same reason, and Jen spends less time correcting the same problems.

## Inputs

Three signals are enough to trigger a writeback. One is enough — you don't need all three.

- A recurring mistake: an agent made the same kind of error twice, or a pattern shows up in more than one piece of work (wrong tone, wrong structure, wrong assumption about a builder's context).
- A client kickback: a builder or client corrected something — copy, structure, positioning, a workflow step — and the correction reveals a gap in how the work gets done.
- Three edits in the same direction: a draft got revised three times and all three changes pointed the same way. That direction is the lesson.

These are the triggers. Surprise counts. Pattern counts. Ceremony does not. Do not run this loop after every task — only when one of the above is true.

## Outputs

Two things can be written when a signal fires:

**1. A memory node to BF-Signal**
Post to `https://bf-context-stream.onrender.com/api/memory/nodes` with the lesson in plain language: what happened, what the correct pattern is, why the old approach failed. This is append-only. It does not change existing records. The node shows up on `/bootstrap` the next time any tool reads it — which means the lesson is live context on the next task, in any tool Jen is working from.

Memory nodes are the right output for recurring patterns, failure modes, better approaches, and edge cases that any agent should know going forward.

**2. A directive update**
If the signal reveals that a rule needs to change — not just a pattern to know about, but an instruction that should govern future routing or behavior — update the directive that covers that area. This is the slower, heavier lever. Use it when the gap will repeat and memory alone won't close it.

Directive edits require Jen's explicit approval before the file changes (see Boundary conditions below).

## Boundary conditions

**Memory writes are safe to do without approval.** They are append-only — nothing gets overwritten, nothing gets deleted. Writing a node that turns out to be wrong does not break anything. It can be corrected with another node.

**Do not write memory locally.** The local memory directory is a read-only cache that syncs from BF-Signal a few times a day. Write to the API, not to the local files.

**Self-anneal directive updates land automatically.** When a failure → fix → directive update cycle fires, the directive change is part of the fix, not a separate approval step. The whole point is that the system gets smarter without Jen having to babysit every fix.

**Brand-new directives or rule changes NOT triggered by an observed failure are different.** Those still need Jen's explicit yes — "approved" or "do it" counts, "looks good" does not. A bad directive edit that isn't tied to a real failure can cause a whole category of work to go wrong, so the bar stays high outside the self-anneal loop.

**Nothing in this loop runs automatically after a task ends.** The trigger is a real signal, not task completion. If there is no signal, there is no writeback.

## Verification

Two things prove the loop worked:

1. The lesson appears on `/bootstrap` — call `https://bf-context-stream.onrender.com/bootstrap` and confirm the node is present.
2. The next time the same situation comes up, the agent's first response reflects the lesson without needing to be corrected. Same input, better output.

If the lesson was captured but the next decision didn't improve, the node wasn't written clearly enough or wasn't specific enough to fire in the right context. Rewrite it plainer.

## Related skills

None yet.

## Learnings

_(Append edge cases and resolutions here as they occur.)_
