# Marketing AI Team + Skills + Outbound Context

## Purpose
This context combines three reusable systems:
1. Building an AI marketing team in Claude Code.
2. Building a Claude marketing skills stack.
3. Writing outbound copy that gets replies.

Use this as lightweight operating context, not as full transcript storage.

---

# 1. AI Marketing Team in Claude Code

## Core Idea
Claude can act like a full marketing team when the work is split into:
- repeatable skills
- focused agents
- clear routing rules
- shared project context

## Build Sequence
1. Map weekly marketing work.
2. Turn repeatable workflows into skills.
3. Group similar skills into focused agents.
4. Update `CLAUDE.md` so Claude knows when to use each agent or skill.
5. Give complex campaign tasks to the team and let agents coordinate.

## Recommended Project Folder
```txt
brand-project/
  CLAUDE.md
  context/
    brand-voice.md
    style-guide.md
    product-offers.md
    marketing-strategy.md
    ICP.md
  templates/
    decks/
    social-creatives/
    landing-pages/
  skills/
  agents/
  marketing/
    ads/
    pages/
    presentations/
    reports/
    campaigns/
```

## Example Marketing Agents
### Campaign Strategist
Owns campaign planning, positioning, sequencing, offers, and launch structure.

### Market Researcher
Owns competitor research, audience research, trends, and insights.

### Content Creator
Owns blogs, social posts, lead magnets, captions, and repurposing.

### Creative Designer
Owns visuals, social creative, carousel layouts, image prompts, and brand style.

### Data Analyst
Owns performance reports, dashboards, campaign data, channel analysis, and KPI summaries.

## Example Marketing Skills
- branded deck creation
- brand voice
- brand design system
- campaign planning brief
- campaign report
- data visualization
- blog writing
- lead magnet creation
- social carousel design
- social creative design
- landing page builder
- animated motion/video
- skill library manager

## Routing Rule
Use an agent when the task needs judgment, synthesis, research, or multi-step orchestration.

Use a skill when the task is repeatable, executional, and has a known process.

## Team Orchestration Example
Task:
> Launch a Japan Cherry Blossom campaign with research, campaign brief, social posts, landing page, and ad creatives.

Expected flow:
1. Market researcher researches audience/trends.
2. Campaign strategist creates campaign brief.
3. Content creator writes social and landing page copy.
4. Creative designer creates visuals.
5. Data analyst prepares forecast/tracking structure.

## Task Board Model
A shared Notion board can let humans add marketing tasks.

Each task should include:
- priority
- title
- details
- status
- assigned agent
- output links
- completion status

Claude can scan pending tasks, execute by priority, update status, and add output file paths.

---

# 2. Claude Marketing Skills Stack

## Three Skill Types
### Brand Skills
Define brand standards:
- voice
- tone
- visual identity
- design system
- examples
- do/don’t rules

Build these first because most marketing work depends on brand consistency.

### Function Skills
Handle recurring marketing tasks:
- campaign planning
- deck creation
- carousel creation
- landing page creation
- reporting
- data visualization
- email sequence creation

### Specialty Skills
Handle domain-specific rules:
- healthcare compliance
- real estate/home builder language
- local market positioning
- platform-specific ad constraints
- client-specific rules

## Best Skill-Building Pattern
1. Give Claude context.
2. Give Claude examples/templates.
3. Ask Claude to analyze what good looks like.
4. Create a skill from that analysis.
5. Test the skill on real work.
6. Fix the skill based on output errors.
7. Version it.
8. Store it in a library.

## Design System Skill
Use brand assets to extract:
- colors
- fonts
- logo usage
- UI components
- visual rules
- layout patterns
- mockups

Then export as a reusable Claude skill and place it in the project’s `skills/` folder.

## Campaign Workflow Skill Stack
A strong campaign system can include:
- brand voice skill
- brand design system skill
- campaign planning skill
- carousel design skill
- animated motion skill
- landing page skill
- campaign tracker skill
- skill library manager

## Skill Library
Store reusable skills in Notion or another source of truth.

Track:
- skill name
- description
- category
- version
- skill file
- owner
- last updated
- status

Use a scheduled routine to check for unpublished or outdated skills and sync updates.

## Practical Rule
Start with one skill. Make it work well. Then build the next.

Do not pile many half-working skills into the system. Quality beats volume.

---

# 3. Outbound Copywriting Framework

## Core Problem
Outbound asks a stranger with no existing trust to pay attention and take action.

The copy must lower skepticism fast.

## Psychology Principles
Use these carefully and ethically:
- give first
- micro-commitments
- social proof
- authority
- rapport
- scarcity
- shared identity

## Main Rule
Outbound should feel like one person writing directly to one person.

Avoid:
- corporate tone
- “hope this finds you well”
- long intros
- vague claims
- bloated signatures
- obvious AI personalization
- generic praise
- too many steps

## Four-Part Outbound Formula
### 1. Personalization
Goal: make them think, “Wait, do I know this person?”

Keep it short:
- one sentence is best
- two max
- casual
- specific or cold-readable
- not obviously salesy

Good shape:
> Saw [specific/simple thing]. Made me think of [relevant observation].

### 2. Who Am I / Why It Matters
Goal: prove you are not random.

Use:
- relevant client example
- similar company
- specific result
- industry overlap

Good shape:
> I help [similar business/person] get [specific result] with [mechanism].

### 3. Offer
Goal: make the value obvious and reduce risk.

Strong offer formula:
> I’ll do X in Y time, or Z risk reversal.

Examples:
- I’ll get you 20 qualified calls in 60 days or keep working free until I do.
- I’ll find 10 missed referral opportunities in your past projects. No pitch unless it is useful.
- I’ll record a 5-minute teardown showing where leads are leaking.

Best offers are:
- specific
- believable
- tied to their business
- low-friction
- risk-reversed

### 4. CTA
Goal: make the next step easy.

Avoid:
- “thoughts?”
- “interested?”
- “let me know”

Use a specific next action:
> Worth me sending the teardown?
> Want me to send the 3 fixes?
> Can I send the 5-minute video?
> Open to a 15-minute call tomorrow at 3:30?

## Offer Formula
Conversion improves when:

- perceived ROI is high
- trust is high
- friction is low

Mental model:
```txt
Conversion = (ROI x Trust) / Friction
```

## Iteration Rule
Do not trust your gut. Test.

Track:
- open rate
- reply rate
- positive reply rate
- booked call rate
- proposal sent rate
- close rate
- lifetime value by campaign

Kill weak variants. Build new variants from winners.

## Best Outbound Frame
Short. Human. Plain. Slightly imperfect.

The reader should feel:
> This person actually looked at my business and might have something useful.

## B+F Application
For branded+Flow, outbound should lead with a useful observation, not a pitch.

Best initial offers:
- quick website/client experience teardown
- missed referral signal audit
- past-project visibility audit
- Google/Instagram/client journey check
- “finished homes into future introductions” opportunity map

Good CTA:
> Want me to send the 3 places I think you’re losing introductions?
