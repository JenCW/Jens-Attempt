#!/usr/bin/env python3
"""
deep_research.py — fan ONE prompt out to Claude, ChatGPT (Deep Research),
and Perplexity at the same time. Saves each answer as a markdown file,
builds a combined report, and copies your prompt to the clipboard so you
can paste it straight into Cowork.

No pip installs needed — uses only Python's built-in libraries.

USAGE
    python3 deep_research.py "your research question here"

It runs every provider you have an API key for and skips the rest.
Keys are read from these environment variables:
    ANTHROPIC_API_KEY     -> Claude
    OPENAI_API_KEY        -> ChatGPT Deep Research
    PERPLEXITY_API_KEY    -> Perplexity

Results land in:  ~/deep-research/<timestamp>-<short-title>/
"""

import json
import os
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime

# ---------------------------------------------------------------------------
# Model settings — change these if you want different/cheaper models.
# Override any of them with an environment variable of the same name.
# ---------------------------------------------------------------------------
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")
# OpenAI deep research: "o3-deep-research" = best/slowest,
# "o4-mini-deep-research" = faster/cheaper.
OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "o4-mini-deep-research")
PERPLEXITY_MODEL = os.environ.get("PERPLEXITY_MODEL", "sonar-deep-research")

# Deep research can take several minutes. Generous timeout (seconds).
HTTP_TIMEOUT = int(os.environ.get("DR_TIMEOUT", "1800"))


def _post(url, headers, payload):
    """POST JSON, return parsed JSON. Raises on HTTP error with body text."""
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _get(url, headers):
    """GET JSON, return parsed JSON. Raises on HTTP error with body text."""
    req = urllib.request.Request(url, headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


# ---------------------------------------------------------------------------
# Pull provider keys from a Render.com environment variable group.
#
# Set RENDER_API_KEY once (https://dashboard.render.com/u/settings#api-keys).
# Optionally set RENDER_ENV_GROUP_ID to target one group directly; otherwise
# the script scans all your env groups and grabs the keys it needs by name.
#
# It looks for these names (first match wins) so it works with whatever you
# already called them in Render:
#   Claude      -> ANTHROPIC_API_KEY, CLAUDE_API_KEY
#   ChatGPT     -> OPENAI_API_KEY, OPENAI_KEY, CHATGPT_API_KEY
#   Perplexity  -> PERPLEXITY_API_KEY, PPLX_API_KEY, PERPLEXITY_KEY
# ---------------------------------------------------------------------------
KEY_ALIASES = {
    "ANTHROPIC_API_KEY": ["ANTHROPIC_API_KEY", "CLAUDE_API_KEY"],
    "OPENAI_API_KEY": ["OPENAI_API_KEY", "OPENAI_KEY", "CHATGPT_API_KEY"],
    "PERPLEXITY_API_KEY": ["PERPLEXITY_API_KEY", "PPLX_API_KEY", "PERPLEXITY_KEY"],
}


def _render_group_vars(group, headers):
    """Return {key: value} for one env group (handles both response shapes)."""
    gid = group.get("id")
    if not gid:
        return {}
    detail = _get(f"https://api.render.com/v1/env-groups/{gid}", headers)
    eg = detail.get("envGroup", detail)
    return {v["key"]: v.get("value", "") for v in eg.get("envVars", []) if "key" in v}


def resolve_keys_from_render():
    """Fill any missing provider keys from a Render env group. Best-effort."""
    needed = [k for k in KEY_ALIASES if not os.environ.get(k)]
    if not needed:
        return  # already have everything locally
    render_key = os.environ.get("RENDER_API_KEY")
    if not render_key:
        return  # no Render access configured; fall back to local env
    headers = {"Authorization": f"Bearer {render_key}", "Accept": "application/json"}

    # Build a name->value map from the chosen group(s).
    found = {}
    try:
        gid = os.environ.get("RENDER_ENV_GROUP_ID")
        if gid:
            found.update(_render_group_vars({"id": gid}, headers))
        else:
            listing = _get(
                "https://api.render.com/v1/env-groups?limit=100", headers
            )
            for entry in listing:
                grp = entry.get("envGroup", entry)
                try:
                    found.update(_render_group_vars(grp, headers))
                except Exception:  # noqa: BLE001
                    continue  # skip a group we can't read, keep going
    except urllib.error.HTTPError as e:
        print(f"  (Render lookup failed: HTTP {e.code} — using local env only)")
        return
    except Exception as e:  # noqa: BLE001
        print(f"  (Render lookup failed: {e} — using local env only)")
        return

    # Map found names onto the standard env var names the providers expect.
    for std_name, aliases in KEY_ALIASES.items():
        if os.environ.get(std_name):
            continue
        for alias in aliases:
            if found.get(alias):
                os.environ[std_name] = found[alias]
                print(f"  Render: loaded {std_name} (from '{alias}')")
                break


# ---------------------------------------------------------------------------
# Provider: Claude (Anthropic) with server-side web search
# ---------------------------------------------------------------------------
def run_claude(prompt, out):
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        out["Claude"] = None
        return
    try:
        result = _post(
            "https://api.anthropic.com/v1/messages",
            {
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            {
                "model": ANTHROPIC_MODEL,
                "max_tokens": 8000,
                "tools": [
                    {
                        "type": "web_search_20250305",
                        "name": "web_search",
                        "max_uses": 8,
                    }
                ],
                "messages": [
                    {
                        "role": "user",
                        "content": (
                            "Do thorough, multi-source research and write a "
                            "detailed, well-organized report with citations.\n\n"
                            + prompt
                        ),
                    }
                ],
            },
        )
        parts = [
            b.get("text", "")
            for b in result.get("content", [])
            if b.get("type") == "text"
        ]
        out["Claude"] = "\n".join(p for p in parts if p).strip() or "(no text returned)"
    except urllib.error.HTTPError as e:
        out["Claude"] = f"ERROR {e.code}: {e.read().decode('utf-8', 'replace')}"
    except Exception as e:  # noqa: BLE001
        out["Claude"] = f"ERROR: {e}"


# ---------------------------------------------------------------------------
# Provider: ChatGPT Deep Research (OpenAI Responses API)
# ---------------------------------------------------------------------------
def run_openai(prompt, out):
    key = os.environ.get("OPENAI_API_KEY")
    if not key:
        out["ChatGPT (Deep Research)"] = None
        return
    try:
        result = _post(
            "https://api.openai.com/v1/responses",
            {
                "Authorization": f"Bearer {key}",
                "content-type": "application/json",
            },
            {
                "model": OPENAI_MODEL,
                "input": prompt,
                "tools": [{"type": "web_search_preview"}],
            },
        )
        # Easiest path: the convenience field if present.
        text = result.get("output_text")
        if not text:
            chunks = []
            for item in result.get("output", []):
                if item.get("type") == "message":
                    for c in item.get("content", []):
                        if c.get("type") == "output_text":
                            chunks.append(c.get("text", ""))
            text = "\n".join(chunks)
        out["ChatGPT (Deep Research)"] = (text or "(no text returned)").strip()
    except urllib.error.HTTPError as e:
        out["ChatGPT (Deep Research)"] = (
            f"ERROR {e.code}: {e.read().decode('utf-8', 'replace')}"
        )
    except Exception as e:  # noqa: BLE001
        out["ChatGPT (Deep Research)"] = f"ERROR: {e}"


# ---------------------------------------------------------------------------
# Provider: Perplexity sonar-deep-research
# ---------------------------------------------------------------------------
def run_perplexity(prompt, out):
    key = os.environ.get("PERPLEXITY_API_KEY")
    if not key:
        out["Perplexity"] = None
        return
    try:
        result = _post(
            "https://api.perplexity.ai/chat/completions",
            {
                "Authorization": f"Bearer {key}",
                "content-type": "application/json",
            },
            {
                "model": PERPLEXITY_MODEL,
                "messages": [
                    {
                        "role": "system",
                        "content": "Be thorough. Research deeply and cite sources.",
                    },
                    {"role": "user", "content": prompt},
                ],
            },
        )
        text = result["choices"][0]["message"]["content"]
        citations = result.get("citations") or []
        if citations:
            text += "\n\n## Sources\n" + "\n".join(
                f"{i+1}. {c}" for i, c in enumerate(citations)
            )
        out["Perplexity"] = text.strip()
    except urllib.error.HTTPError as e:
        out["Perplexity"] = f"ERROR {e.code}: {e.read().decode('utf-8', 'replace')}"
    except Exception as e:  # noqa: BLE001
        out["Perplexity"] = f"ERROR: {e}"


def slug(text, n=40):
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s[:n] or "research"


def copy_to_clipboard(text):
    """Best-effort clipboard copy (mac: pbcopy, linux: xclip/xsel)."""
    for cmd in (["pbcopy"], ["xclip", "-selection", "clipboard"], ["xsel", "-b"]):
        try:
            p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
            p.communicate(text.encode("utf-8"))
            if p.returncode == 0:
                return True
        except FileNotFoundError:
            continue
    return False


def main():
    if len(sys.argv) < 2 or not " ".join(sys.argv[1:]).strip():
        print("Usage:")
        print('  python3 deep_research.py "your research question"')
        print("  python3 deep_research.py path/to/prompt.txt   (for long prompts)")
        sys.exit(1)

    args = sys.argv[1:]
    # If the single argument is a file that exists, read the prompt FROM the file.
    # This is the safe way to run long prompts — no shell-quoting headaches.
    if len(args) == 1 and os.path.isfile(os.path.expanduser(args[0])):
        with open(os.path.expanduser(args[0]), "r") as f:
            prompt = f.read().strip()
        print(f"Loaded prompt from file: {args[0]}")
    elif args and args[0] in ("-f", "--file") and len(args) >= 2:
        with open(os.path.expanduser(args[1]), "r") as f:
            prompt = f.read().strip()
        print(f"Loaded prompt from file: {args[1]}")
    else:
        prompt = " ".join(args).strip()

    if not prompt:
        print("Prompt is empty.")
        sys.exit(1)

    # Pull any missing keys from your Render env group (no-op if not configured).
    if any(not os.environ.get(k) for k in KEY_ALIASES):
        print("Checking Render for API keys...")
        resolve_keys_from_render()

    providers = [
        ("Claude", run_claude),
        ("ChatGPT (Deep Research)", run_openai),
        ("Perplexity", run_perplexity),
    ]
    have_keys = {
        "Claude": bool(os.environ.get("ANTHROPIC_API_KEY")),
        "ChatGPT (Deep Research)": bool(os.environ.get("OPENAI_API_KEY")),
        "Perplexity": bool(os.environ.get("PERPLEXITY_API_KEY")),
    }
    active = [name for name, _ in providers if have_keys[name]]

    if not active:
        print("No API keys found. Set at least one of:")
        print("  ANTHROPIC_API_KEY  OPENAI_API_KEY  PERPLEXITY_API_KEY")
        sys.exit(1)

    print(f'\nResearching: "{prompt}"')
    print("Running:", ", ".join(active))
    skipped = [n for n in have_keys if not have_keys[n]]
    if skipped:
        print("Skipped (no key):", ", ".join(skipped))

    # --- copy prompt to clipboard for Cowork (no API) ---
    if copy_to_clipboard(prompt):
        print("\n📋 Prompt copied to clipboard — paste it into Cowork with ⌘V.")

    print("\nWorking... deep research can take several minutes.\n")

    out = {}
    threads = []
    start = time.time()
    for name, fn in providers:
        if have_keys[name]:
            t = threading.Thread(target=fn, args=(prompt, out), daemon=True)
            t.start()
            threads.append(t)
    for t in threads:
        t.join()
    elapsed = int(time.time() - start)

    # --- save results ---
    stamp = datetime.now().strftime("%Y-%m-%d_%H%M")
    folder = os.path.expanduser(f"~/deep-research/{stamp}-{slug(prompt)}")
    os.makedirs(folder, exist_ok=True)

    combined = [f"# Deep research: {prompt}\n", f"_Run {stamp} · {elapsed}s_\n"]
    for name in active:
        body = out.get(name) or "(no result)"
        fname = name.split(" ")[0].lower() + ".md"
        with open(os.path.join(folder, fname), "w") as f:
            f.write(f"# {name}\n\n## Prompt\n{prompt}\n\n## Answer\n{body}\n")
        combined.append(f"\n\n---\n\n## {name}\n\n{body}\n")

    combined_path = os.path.join(folder, "combined.md")
    with open(combined_path, "w") as f:
        f.write("\n".join(combined))

    print(f"Done in {elapsed}s. Saved to:\n  {folder}\n")
    for name in active:
        status = "ok"
        val = out.get(name) or ""
        if val.startswith("ERROR"):
            status = val.splitlines()[0]
        print(f"  - {name}: {status}")

    # open the folder (mac/linux), ignore if not available
    try:
        opener = "open" if sys.platform == "darwin" else "xdg-open"
        subprocess.Popen([opener, folder])
    except Exception:  # noqa: BLE001
        pass


if __name__ == "__main__":
    main()
