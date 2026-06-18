# Folder-as-Workspace AI Architecture

## Core Idea

AI work gets better when context is organized like a real workspace, not dumped into one giant prompt.

A folder system can act like memory because the **location of each file tells the AI what the file is for**.

Think of it like a house:

- The top-level file is the **floor plan**.
- Each folder is a **room**.
- Each markdown file is a **set of instructions for that room**.
- Skills and tools are the **equipment inside the room**.

The AI does not need to read everything. It only needs to know where it is, what task it is doing, what files matter, and what files to ignore.

---

## Why This Matters

Most people use AI like this:

1. Open a new chat.
2. Paste a huge prompt.
3. Upload random context.
4. Ask for work.
5. Start over when the chat gets messy.

That breaks down because AI has a limited context window. If you give it everything, it wastes attention on things that do not matter.

A folder-based workspace solves that by giving the AI **routing**.

Instead of saying:

> “Here is everything about my business. Figure it out.”

You say:

> “For this task, go to this folder, read these files, skip those files, and use these tools.”

---

## The Main Claim

Creative work, technical work, and business work are not separate problems anymore.

They are different lenses on the same operating system.

| Lens | What It Looks Like | What It Really Is |
|---|---|---|
| Creative | Voice, visuals, scripts, brand, taste | A repeatable production system |
| Technical | Files, folders, routing, tools, naming | A software architecture |
| Business | Delivery, client work, retainers, IP | A repeatable business model |

The same folder structure can support all three.

---

## The Three Bets on AI Memory

### 1. Vector / Embedding Memory

This approach turns content into numbers and searches for similar meaning.

**Good for:**

- Large knowledge bases
- Semantic search
- Finding related ideas

**Problems:**

- Can be slow to set up
- Can be expensive to maintain
- Can retrieve vaguely related information instead of the exact thing needed
- Often requires extra infrastructure

---

### 2. LLM-Maintained Wiki

This approach uses markdown pages that an AI maintains over time.

**Good for:**

- Entity pages
- Linked knowledge
- Audited notes
- Contradiction tracking

**Problems:**

- Needs ongoing maintenance
- Only stays useful if the AI keeps tending it
- Can become another system to manage

---

### 3. Folder-Based Memory

This approach uses folders, filenames, and markdown files as the memory system.

**Good for:**

- Human-readable workflows
- Client delivery systems
- Creative production
- Repeatable business operations
- Fast routing without extra software

**Why it works:**

The folder path carries meaning.

Example:

```text
projects/nlp-logix/video-series/video-01/scene-03.md
```

That path already tells the AI:

- This is client work.
- It belongs to NLP Logix.
- It is part of a video series.
- It belongs to video 01.
- It is scene 03.

The AI inherits context from the folder structure before it even reads the file.

---

## The Three-Layer Routing System

## Layer 1: Top-Level Identity and Navigation

This is the root instruction file.

Common names:

```text
CLAUDE.md
README.md
CONTEXT.md
AGENTS.md
```

This file tells the AI:

- What this workspace is
- What folders exist
- What each folder is for
- Which files to read first
- Naming conventions
- What not to touch
- How to route different task types

Simple metaphor:

> This is the map on the wall when the AI walks into the building.

### Example Structure

```markdown
# Workspace Router

## Purpose
This workspace runs content, production, and delivery workflows.

## Main Areas

| Folder | Purpose | Read When |
|---|---|---|
| /writing-room | Drafting scripts, essays, posts, newsletters | Writing tasks |
| /production | Turning scripts into assets, specs, builds, outputs | Build tasks |
| /community | Course, audience, comments, docs, distribution | Community tasks |

## Default Rule
Do not read every folder. Route by task.
```

---

## Layer 2: Workspace-Level Context Files

Each major folder gets its own context file.

Example:

```text
/writing-room/context.md
/production/context.md
/community/context.md
```

These files tell the AI how to work inside that specific room.

### Writing Room Example

```markdown
# Writing Room Context

## Purpose
Use this space for scripts, essays, newsletters, and content drafts.

## Process
1. Understand the topic.
2. Find the angle.
3. Draft the piece.
4. Check for weak logic.
5. Clean the final version.

## Read These Files
- voice.md
- audience.md
- examples.md

## Skip These Files
- old-drafts/
- archive/
- production-builds/
```

### Production Example

```markdown
# Production Context

## Purpose
Use this space to turn approved scripts or briefs into production assets.

## Pipeline
1. Brief
2. Spec
3. Build
4. Output

## Read These Files By Stage

| Stage | Read | Output |
|---|---|---|
| Brief | script.md, brand.md | brief.md |
| Spec | brief.md, design-system.md | spec.md |
| Build | spec.md, components.md | working files |
| Output | export-rules.md | final assets |
```

---

## Layer 3: Skills, MCP Servers, and Tools

Skills and tools should not sit loose. They should be wired into the folder system.

The question is not:

> “What skills do I have?”

The better question is:

> “At what stage of this workflow should this skill be used?”

### Example

```markdown
## Tool Routing

| Task | Use These Files | Optional Tools |
|---|---|---|
| Write a script | voice.md, audience.md, outline.md | writing-skill |
| Build an animation | spec.md, design-system.md | animation-skill |
| Export a PDF | final.md, export-rules.md | pdf-skill |
| Test a website | test-plan.md, urls.md | browser-testing-skill |
```

This keeps tools attached to the work instead of floating around randomly.

---

## Naming Conventions Replace a Lot of Databases

Good naming conventions help AI find the right thing without needing a database.

### Bad File Names

```text
final.md
new-script.md
thing.md
client-notes.md
draft-latest.md
```

### Better File Names

```text
2026-03-14_api-auth-guide_draft-v1.md
2026-03-14_api-auth-guide_draft-v2.md
2026-03-14_api-auth-guide_final.md
client-nlp-logix_video-01_scene-03_spec.md
```

Good filenames answer:

- What is this?
- Who is it for?
- What stage is it in?
- What version is it?
- Where should it go next?

---

## Folder as App

The folder becomes the interface.

Instead of building a full app, database, dashboard, or custom tool, the workflow can live inside folders and markdown files.

That means:

- The human can read it.
- The AI can read it.
- The system can be copied.
- The system can be edited quickly.
- The system does not require heavy infrastructure.

The folder is not just storage.

It is the operating system for the work.

---

## Business Model Insight

The valuable thing is not always the final deliverable.

The valuable thing is the repeatable system that produces the deliverable.

Example:

| Surface Output | Real Asset |
|---|---|
| Video series | Production system |
| Brand deck | Brand operating system |
| Client files | Delivery architecture |
| AI prompts | Routing logic |
| Templates | Reusable IP |

A client may ask for the videos, website, deck, or content.

But what they may really need is the system that keeps producing those assets.

---

## Creative Work and AI

AI does not replace taste.

AI handles the logistics around taste.

### Creative Work

- Choosing the idea
- Shaping the message
- Knowing what feels right
- Editing the script
- Directing the output
- Fixing what does not land

### Logistics Work

- Renaming files
- Resizing exports
- Matching brand colors
- Moving drafts
- Reformatting assets
- Reusing templates
- Pulling the right context

The goal is to give the human more time for the first list by automating or routing the second list.

---

## Practical Workspace Blueprint

Use this as a starting structure.

```text
workspace/
├── CLAUDE.md
├── README.md
│
├── 00-admin/
│   ├── context.md
│   ├── decisions.md
│   └── archive/
│
├── 01-writing-room/
│   ├── context.md
│   ├── voice.md
│   ├── audience.md
│   ├── drafts/
│   └── finals/
│
├── 02-production/
│   ├── context.md
│   ├── design-system.md
│   ├── components.md
│   ├── briefs/
│   ├── specs/
│   ├── builds/
│   └── outputs/
│
├── 03-delivery/
│   ├── context.md
│   ├── client-notes.md
│   ├── approvals/
│   └── final-deliverables/
│
└── 99-archive/
```

---

## Minimal `CLAUDE.md` Template

```markdown
# Workspace Operating Instructions

## Role
You are working inside a folder-based workspace. Do not guess where context lives. Route by task.

## Rule
Never read the entire workspace unless explicitly asked. Read only the files required for the current task.

## Folder Map

| Folder | Purpose | Read When |
|---|---|---|
| /00-admin | Decisions, logs, archive, workspace notes | Admin or history tasks |
| /01-writing-room | Scripts, posts, essays, newsletters | Writing tasks |
| /02-production | Specs, builds, assets, exports | Production tasks |
| /03-delivery | Client-ready work and approvals | Delivery tasks |
| /99-archive | Old work | Only when asked |

## Task Routing

| If the task is... | Start Here | Then Read |
|---|---|---|
| Writing | /01-writing-room/context.md | voice.md, audience.md |
| Production | /02-production/context.md | design-system.md, components.md |
| Delivery | /03-delivery/context.md | client-notes.md, approvals/ |
| Admin | /00-admin/context.md | decisions.md |

## Output Rules
- Save drafts in the correct folder.
- Use clear filenames.
- Mark version numbers.
- Do not overwrite approved final files without permission.
- If context is missing, say exactly what is missing.
```

---

## Simple Implementation Steps

1. Create one main workspace folder.
2. Add a root `CLAUDE.md` file.
3. Add 3–5 main folders based on the kinds of work you do.
4. Add one `context.md` file inside each folder.
5. Add routing tables.
6. Add naming conventions.
7. Add skills/tools only where they belong in the workflow.
8. Start using the folder with real work.
9. Fix the instructions whenever the AI guesses wrong.
10. Let the system improve through use.

---

## Questions Raised by the Comments

The comments surfaced useful follow-up questions:

### Should Obsidian be separate from the folder system?

Not necessarily. Obsidian can sit on top of the same markdown folder system. The key is not the app. The key is whether the files are organized in a way that both humans and AI can route through.

### Can Gemini CLI work with the same folder system?

Yes, in principle. The folder system is tool-agnostic. Claude, Gemini CLI, Codex, local models, and other AI tools can all work with the same structure if they can read the files.

### Is this just skills?

Partly, but not fully.

Skills are reusable instructions or tools. A folder workspace is the larger operating system that decides when those skills should be used.

### What does “productionized” mean here?

It means turning a local folder workflow into a more formal system using tools like Git, GitHub, Azure DevOps, permissions, templates, version control, and repeatable deployment.

### Can non-coders use this?

Yes. The simplest version is just folders and markdown files. No database required. No custom app required. No heavy code required.

---

## Key Takeaways

- The folder path is context.
- The file name is metadata.
- The root markdown file is the router.
- The folder-level context file is the room instruction sheet.
- Skills are tools inside the workflow, not the workflow itself.
- The system should tell AI what to read and what to ignore.
- Good routing saves tokens, time, and confusion.
- The repeatable folder structure can become business IP.

---

## One-Sentence Summary

A folder-based AI workspace turns messy prompts into a reusable operating system where context, routing, tools, and outputs all live in clear places.
