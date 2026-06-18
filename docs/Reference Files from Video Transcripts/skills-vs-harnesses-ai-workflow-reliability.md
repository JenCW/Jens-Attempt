# Skills vs. Harnesses: Building Reliable AI Workflows

## Core Idea

A lot of people expect 2026 to be the year AI starts doing real business work.

Not small tasks like:

- Writing blog posts
- Drafting social posts
- Summarizing notes

But serious workflows like:

- Compliance audits
- Risk analysis
- Financial reports
- Impact assessments
- Contract reviews
- Multi-stage business operations

The problem is not whether AI can do parts of the work.

The problem is reliability.

For businesses to trust AI systems, they need to behave more like traditional software: repeatable, observable, testable, and dependable.

---

## The Reliability Problem

Agentic workflows compound failure.

If a workflow has 10 steps and each step succeeds 90% of the time, the whole workflow fails often.

Example:

- 90% success per step = many daily failures
- 99% success per step = fewer failures, but still regular issues
- 99.9% success per step = closer to business-grade reliability

The point:

> A workflow is only as reliable as the weakest repeated step inside it.

A good demo can reach the first level of reliability. Production systems need much more.

---

## What Skills Are

Agent skills are portable, self-contained packages of instructions.

They usually include:

- A `SKILL.md` file
- Domain knowledge
- Step-by-step procedures
- Optional support files
- Examples, templates, or helper scripts

For example, a customer onboarding skill might document:

1. Read the client intake form.
2. Check required fields.
3. Create onboarding tasks.
4. Draft the welcome email.
5. Generate the internal handoff note.

The AI reads the skill and tries to follow the process.

---

## Why Skills Help

Skills are useful because they give the AI:

- A known process
- A reusable workflow
- Better context
- Less guessing
- More consistent outputs

They are especially helpful for repeatable work where the AI needs procedural guidance.

Good use cases:

- Drafting emails
- Creating reports
- Following a checklist
- Reviewing documents
- Applying brand rules
- Running known internal processes

---

## Where Skills Break Down

Skills are still mostly instruction-based.

That means they depend on the AI choosing to follow the instructions correctly.

Problems can include:

- Skipping steps
- Quitting early
- Misreading instructions
- Hallucinating missing information
- Forgetting earlier context
- Producing inconsistent formats
- Failing silently

A skill improves behavior, but it does not guarantee execution.

> Skills are guidance. They are not enforcement.

That distinction matters.

---

## What a Harness Is

A harness is the software layer that wraps around an AI model and controls how work happens.

Instead of only telling the AI what to do, a harness builds structure around it.

A harness can:

- Trigger the correct workflow mode
- Control each phase
- Validate outputs
- Save intermediate files
- Call tools in a controlled way
- Ask the human for approval when needed
- Run tests
- Track state
- Restart from a failed step
- Use different models for different tasks
- Generate final files from templates

A simple way to think about it:

> A skill tells the AI the recipe. A harness turns the recipe into a controlled kitchen.

---

## Skills vs. Harnesses

| Area | Skill | Harness |
|---|---|---|
| Main form | Instructions and supporting files | Software-controlled workflow |
| Reliability | Depends on model behavior | Enforced through code, state, and validation |
| Best for | Flexible repeatable tasks | High-stakes multi-step workflows |
| Failure handling | AI may self-correct if instructed | System can detect, block, retry, or escalate |
| State tracking | Usually informal | Explicit state machine or run table |
| Output consistency | Prompt-dependent | Template-driven and programmatic |
| Human approval | Requested by prompt | Built into the workflow gate |
| Scale | Good for individual or guided work | Better for production workflows |

---

## Deterministic Rails

The key idea behind harnesses is putting AI on deterministic rails.

That means the AI is not allowed to freely wander through the workflow.

Instead, the system says:

1. Do this phase.
2. Save this output.
3. Validate it.
4. If valid, move forward.
5. If invalid, retry or ask for help.

This is how AI becomes more dependable.

You do not just prompt it to test itself.

You bake testing, validation, and gating into the process.

---

## Specialized Harness Example: Contract Review

A contract review harness might run like this:

1. Upload contract.
2. Extract document text.
3. Verify extraction succeeded.
4. Classify the contract type.
5. Ask the user clarifying questions.
6. Load the correct legal playbook.
7. Extract clauses.
8. Analyze risk clause by clause.
9. Generate redlines.
10. Create executive summary.
11. Generate final Word document from a template.

The important difference:

The AI is not just asked to “review this contract.”

The workflow is broken into controlled stages.

Each stage has a purpose, input, output, and validation point.

---

## Why File Systems Matter

Harnesses usually need some kind of file system.

This can be:

- A real local folder
- A project workspace
- A virtual file system
- A scratchpad tied to a chat thread

The file system gives the agent a place to:

- Save progress
- Store intermediate outputs
- Reload prior phases
- Avoid stuffing everything into one context window
- Recover after failure

This is important because long-running AI tasks can lose context.

Files act like durable memory.

---

## Sub-Agents and Delegation

A harness can delegate work to sub-agents.

Example:

- Main agent = supervisor/orchestrator
- Sub-agent 1 = clause risk review
- Sub-agent 2 = precedent lookup
- Sub-agent 3 = redline suggestion
- Sub-agent 4 = summary drafting

Each sub-agent can have its own isolated context.

That prevents the main agent’s context from getting polluted or overloaded.

Benefits:

- Cleaner context
- Parallel processing
- Cheaper model usage
- Narrower tasks
- Better control
- More scalable workflows

---

## Model Routing

Harnesses can use different models for different jobs.

Example:

- Stronger model for the main supervisor
- Cheaper/faster model for narrow sub-agent tasks
- Specialized model for extraction or classification
- Deterministic code for formatting and file generation

This keeps cost under control while still using stronger reasoning where it matters.

---

## The 12 Key Harness Design Concepts

### 1. Harness Architecture

Choose the right architecture for the workflow.

Common patterns include:

- Single-threaded supervisor
- Specialized harness
- Autonomous harness
- Multi-agent harness
- DAG-based harness
- Hierarchical harness

The architecture should match the work.

---

### 2. Planning

Harnesses need a plan to keep long-running work on track.

Plans can be:

- **Fixed**: Same steps every time.
- **Dynamic**: The AI creates or adjusts the plan based on the request.

Use fixed plans for high-stakes repeatable workflows.

Use dynamic plans for flexible exploratory work.

---

### 3. File System

A file system gives the agent durable working memory.

It allows the workflow to save:

- Extracted text
- Phase outputs
- Drafts
- Research notes
- Validation results
- Final reports

This makes the process more resilient.

---

### 4. Delegation

Delegation lets the main agent assign focused tasks to sub-agents.

This helps with:

- Parallel work
- Context isolation
- Scaling analysis
- Reducing context rot
- Using cheaper models for narrow jobs

---

### 5. Tool Calling and Guardrails

Harnesses control which tools can be used, when, and under what rules.

Examples:

- Read files
- Search knowledge base
- Generate report
- Write final document
- Push to another system
- Require approval before external action

Tool access should be scoped and intentional.

---

### 6. Memory

Harnesses use both short-term and long-term memory.

Short-term memory:

- Current run files
- Current phase notes
- Temporary summaries

Long-term memory:

- Persistent knowledge base
- Prior decisions
- Client rules
- Playbooks
- Historical patterns

Memory can live in markdown files, databases, knowledge graphs, or other storage systems.

---

### 7. State Management

A specialized harness is often a state machine.

It tracks:

- Current phase
- Completed phases
- Failed phases
- Inputs received
- Outputs generated
- Whether human approval is needed

This allows the system to resume, retry, or stop safely.

---

### 8. Code Execution

Code execution is central to many harnesses.

The AI may generate code, but the harness runs it in a controlled environment.

Useful for:

- Parsing files
- Running checks
- Generating documents
- Transforming data
- Validating outputs
- Testing code changes

Code should run in a secure sandbox when possible.

---

### 9. Context Management

Harnesses protect the main context window.

Instead of dumping everything into the conversation, the system can:

- Save long outputs to files
- Summarize files before loading them
- Let the agent inspect only what it needs
- Compact old context
- Keep the supervisor lean

This reduces context rot.

---

### 10. Human in the Loop

Some steps should require human input.

Examples:

- Confirming assumptions
- Choosing a side in a contract review
- Approving a risky tool call
- Reviewing final output
- Providing missing business context

The point is not to remove the human.

The point is to put the human in the right place.

---

### 11. Validation Loops

Validation loops improve quality.

A harness can:

- Check output format
- Compare results against a playbook
- Run tests
- Fact-check claims
- Retry failed steps
- Block weak outputs
- Ask for clarification

This is where reliability increases.

The system does not just hope the AI got it right.

It checks.

---

### 12. Skills Inside Harnesses

Skills are still useful inside harnesses.

Rule of thumb:

- If something must happen every time, codify it in the harness.
- If something expands capability, put it in a skill.

Skills are flexible.

Harnesses are enforceable.

The strongest systems use both.

---

## Practical Rule

Use a skill when the work is:

- Repeatable
- Guided
- Low to medium risk
- Flexible
- Good enough with human review

Use a harness when the work is:

- High-stakes
- Multi-step
- Long-running
- Expensive to fail
- Needs validation
- Needs repeatable output
- Needs scale

---

## Bottom Line

Skills are a huge improvement over raw prompting.

But skills alone do not create production-grade reliability.

For serious workflows, you need a harness.

The harness is what turns AI from a helpful assistant into a controlled workflow engine.

Best mental model:

> Skill = reusable instruction package.  
> Harness = controlled execution system.  
> Production AI = skills inside harnesses, with validation at every important step.

---

## Notes for branded+Flow

This maps directly to the branded+Flow operating model.

Use skills for:

- Brand voice rules
- Email sequences
- Client intake prompts
- Research checklists
- Website copy guidance
- Reporting templates

Use harnesses for:

- Client onboarding
- Lead Radar workflows
- ClientPulse reporting
- SiteSignal checks
- CRM setup
- Multi-stage client delivery
- Website QA and deployment checks

The practical build direction:

1. Keep the folder/workspace system as the memory layer.
2. Use skills for repeatable task knowledge.
3. Build harnesses around high-value workflows.
4. Add validation gates before anything client-facing ships.
5. Save every phase output so work can resume instead of restarting.

