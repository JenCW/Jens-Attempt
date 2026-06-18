# Deep Research — one prompt, three AIs at once

Paste one command in Terminal. It sends your question to **Claude**, **ChatGPT
Deep Research**, and **Perplexity** at the same time, saves each answer as a
file, and copies your prompt to the clipboard so you can paste it into **Cowork**
yourself (Cowork has no API — it can't be scripted).

---

## Setup — Render mode (recommended, since your keys live in Render)

Your provider keys are already in a Render **environment variable group**. The
script pulls just the three it needs at runtime. You set **one** thing locally.

### 1. Save the script
Put `deep_research.py` in your home folder, e.g. `~/deep-research/deep_research.py`.

### 2. Make sure your keys exist in your Render env group
The script looks for these names (first match wins) — if yours are named
differently, either rename them in Render or add the names to `KEY_ALIASES`
at the top of the script:

- **Claude** → `ANTHROPIC_API_KEY` or `CLAUDE_API_KEY`
- **ChatGPT** → `OPENAI_API_KEY`, `OPENAI_KEY`, or `CHATGPT_API_KEY`
- **Perplexity** → `PERPLEXITY_API_KEY`, `PPLX_API_KEY`, or `PERPLEXITY_KEY`

### 3. Set your Render API key locally (once)
Get one at https://dashboard.render.com/u/settings#api-keys, then run:

```bash
cat >> ~/.zshrc <<'EOF'
export RENDER_API_KEY="rnd_xxxxx"
# Optional but faster — point straight at the group instead of scanning all:
# export RENDER_ENV_GROUP_ID="evg-xxxxx"
dr() { python3 ~/deep-research/deep_research.py "$*"; }
EOF
source ~/.zshrc
```

That's the whole setup. The `dr` line creates your one-word shortcut.

> The script never writes your keys anywhere — it loads them into memory for
> the one run and forgets them. Each run re-fetches from Render.

---

## Alternative — keys straight on your laptop (skip Render)
If you'd rather not use Render, just export the three keys directly and the
script uses them as-is:

```bash
export ANTHROPIC_API_KEY="sk-ant-xxxxx"
export OPENAI_API_KEY="sk-xxxxx"
export PERPLEXITY_API_KEY="pplx-xxxxx"
```
Where to create them: Claude → https://console.anthropic.com ·
ChatGPT → https://platform.openai.com/api-keys ·
Perplexity → https://www.perplexity.ai/settings/api

> Heads-up: ChatGPT's Deep Research API needs a small balance loaded at
> platform.openai.com/billing, and your org may need ID verification on to
> access the deep-research models.

---

## How to use it

```bash
dr "What are the top 5 AI tools small businesses are paying for in 2026, and what do they cost?"
```

That's it. It will:
1. Copy your prompt to the clipboard → paste into Cowork with ⌘V
2. Run all three APIs in parallel (deep research can take a few minutes)
3. Save results to `~/deep-research/<date>-<title>/`
   - `claude.md`, `chatgpt.md`, `perplexity.md`, and `combined.md`
4. Open the results folder automatically

If you'd rather not set up the `dr` shortcut, just run:
```bash
python3 ~/deep-research/deep_research.py "your question"
```

---

## Costs (the honest part)

This is the **paid API**, not the free chat websites. Rough per-run cost for a
meaty question across all three:

- Claude (web search on): ~$0.10–0.50
- ChatGPT Deep Research: ~$0.50–3.00+ (o4-mini is cheaper; o3 is pricier)
- Perplexity sonar-deep-research: $2 / million input + $8 / million output tokens

**Ballpark: $1–5 per full run.** Run only the keys you want to keep costs down.

### Cheaper / faster knobs
Change models by setting these before running (or add to `~/.zshrc`):

```bash
export OPENAI_MODEL="o4-mini-deep-research"   # faster/cheaper (default)
# export OPENAI_MODEL="o3-deep-research"      # best/slowest/priciest
export ANTHROPIC_MODEL="claude-sonnet-4-6"
export PERPLEXITY_MODEL="sonar-deep-research"
```

---

## Troubleshooting

- **"No API keys found"** → check `echo $RENDER_API_KEY`. If empty, you didn't
  `source ~/.zshrc`. If set, the script couldn't find the three keys by name in
  your Render group — confirm the names match the list above.
- **"Render lookup failed: HTTP 401"** → bad/expired `RENDER_API_KEY`.
- **Render scan is slow** → set `RENDER_ENV_GROUP_ID` to skip scanning all groups.
- **ERROR 401** → bad/expired key.
- **ERROR 400 about model access** → that account isn't enabled for that model
  yet (common with OpenAI deep research — verify your org).
- **Takes a long time** → normal. Deep research really does read many sources.
