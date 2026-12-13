# Vigor Outreach

Internal cold-email tool for Vigor Launchpad: reps send templated 1:1 outreach from their own Google Workspace mailboxes, safely paced to protect the primary domain.

- Spec: `docs/01-PRD.md` · Architecture (binding): `docs/02-architecture.md` · Active plan: `docs/superpowers/plans/`
- Stack: Next.js 15 + TypeScript on Vercel, Supabase (Postgres/Auth/Storage/pg_cron), Gmail API via domain-wide delegation.

## Non-negotiable invariants
- Every outgoing message has a plain-text part. No List-Unsubscribe headers and no footer (owner decision 2026-12-13: Primary-tab placement; company details live in the rep's signature). Unsubscribe links in already-sent mail keep working.
- No open/click tracking, ever. Suppression is re-checked right before each send.
- Caps: <=100/mailbox/day, warm-up ramp [20,40,70,100], domain cap 500/day, gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12).
- At-most-once delivery: never auto-retry a message that may have reached Gmail.
- `SENDING_ENABLED=false` everywhere except production.

## Working model (Opus as advisor)
- Main session: `/model opusplan` (Opus plans, Sonnet executes).
- Consult the `architect-advisor` agent (Opus) before schema/engine/deliverability/security changes or after two failed debug attempts.
- Run the `code-reviewer` agent (Opus) after each plan task and before merging.
- Hand pure boilerplate to the `mechanical` agent (Haiku).
- TDD: `npm test` (unit), `npm run test:int` (needs `npx supabase start`).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
