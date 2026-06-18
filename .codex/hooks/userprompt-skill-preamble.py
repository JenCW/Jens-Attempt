#!/usr/bin/env python3
"""
UserPromptSubmit: thin additionalContext reminding skill discipline + find-skills workflow.
Hooks cannot invoke the Skill tool; this is ~200 tokens, not full SKILL.md bodies.
"""

import json
import sys

_THIN_PREAMBLE = """\
## Hooks: skill onset (compressed)

**using-superpowers:** If there's even a slight chance an installed skill applies — invoke the Skill tool *before* you act or ask clarifiers. Process-ish skills before implementation-ish ones. Repo/user instructions beat skill defaults.

**find-skills:** If the request might match a reusable ecosystem capability, brief-check with `npx skills find <keywords>` and skim https://skills.sh/ (leaderboard) before inventing a one-off workflow. Prefer well-used, reputable packages; propose `npx skills add …` only if the human wants installs.

(Subagent narrowly scoped for one task → keep skills scoped to that task.)

Full SKILL sources: ~/.claude/skills/find-skills/SKILL.md and superpowers plugin `using-superpowers` when needed.
"""


def main() -> None:
    if not sys.stdin.isatty():
        _ = sys.stdin.read()

    out = {
        "hookSpecificOutput": {
            "hookEventName": "UserPromptSubmit",
            "additionalContext": _THIN_PREAMBLE.strip(),
        }
    }
    sys.stdout.write(json.dumps(out))


if __name__ == "__main__":
    main()
