# branded+Flow Marketing Site Root Drop-In

Copy these folders into the root of the marketing site repo:

- `directives/` -> repo root instructions for Claude Code
- `public/brand/` -> logo and plus-mark assets usable by the React/Vite site

After copying, run Claude Code from the marketing site repo root and tell it:

```text
Read /directives/claude-code-master-prompt.md first.
Follow the directive files in /directives.
Use brand assets from /public/brand.
Do not use any old Claude Design spec unless explicitly instructed.
```
