<!-- LOCKED — deterministic module v1 -->

# Skill: Competitive analysis (initiation)

## Purpose

Third pass of **Differentiation Research / initiation**: **who else** shows up for the same buyer, **how** they
position, and **what to watch** — deterministic JSON (stub stage).

## Task

Produce one artifact:

- **File:** `clients/{client_id}/research/initiation/competitive-analysis.json`

## Output schema (deterministic)

| Field | Type | Rules |
| ----- | ---- | ----- |
| `client_id` | string | Path-safe, non-empty. |
| `query` | string | Non-empty scope / prompt. |
| `module` | string | Literal `competitive-analysis`. |
| `landscape_summary` | string | Non-empty. |
| `competitors` | object[] | ≥1; each has non-empty `name`, `positioning`, `differentiators`, `watchouts`. |

## Execution flow

Runner → eval → refine (once) → write JSON.

## Rules

- No external APIs (stub). Later: wire website-competitive skill / MCP only where directives allow.
- Same inputs → same JSON.
