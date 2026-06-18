<!-- LOCKED — deterministic module v1 -->

# Skill: Niche research (initiation)

## Purpose

Second pass of **Differentiation Research / initiation**: **who** the builder serves, **how** the niche is bounded,
and **what language** the market uses — deterministic JSON (stub stage).

## Task

Produce one artifact:

- **File:** `clients/{client_id}/research/initiation/niche-research.json`

## Output schema (deterministic)

| Field | Type | Rules |
| ----- | ---- | ----- |
| `client_id` | string | Path-safe, non-empty. |
| `query` | string | Non-empty scope / prompt. |
| `module` | string | Literal `niche-research`. |
| `niche_statement` | string | Non-empty. |
| `buyer_personas` | object[] | ≥1; each `name` + `behaviors` non-empty. |
| `market_forces` | string[] | ≥1 non-empty strings. |
| `language_bank` | string[] | ≥1 non-empty strings (phrases the niche uses). |

## Execution flow

Runner → eval → refine (once) → write JSON.

## Rules

- No external APIs (stub).
- Same inputs → same JSON.
- Run after **marketing-research** when you want the full initiation sequence (order is convention, not enforced in
  code).
