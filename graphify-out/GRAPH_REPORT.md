# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 9 files · ~7,995 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 56 nodes · 49 edges · 11 communities (7 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Review Focus
- PRD — Vigor Outreach (internal cold-email tool)
- Vigor Outreach — Technical Architecture
- Vigor Outreach
- 5. Requirements
- 4. Sending engine
- Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan
- .claude/CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `Review Focus` - 14 edges
2. `PRD — Vigor Outreach (internal cold-email tool)` - 10 edges
3. `Vigor Outreach — Technical Architecture` - 10 edges
4. `Vigor Outreach` - 4 edges
5. `5. Requirements` - 4 edges
6. `4. Sending engine` - 4 edges
7. `Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan` - 4 edges
8. `graphify` - 1 edges
9. `Non-negotiable invariants` - 1 edges
10. `Working model (Opus as advisor)` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities (11 total, 4 thin omitted)

### Community 0 - "Review Focus"
Cohesion: 0.14
Nodes (14): Review Focus, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+6 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.18
Nodes (9): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 6. Success metrics, 7. Open questions, 8. Timeline & phasing, Appendix — Brainstorm outcomes (2026-12-05) (+1 more)

### Community 2 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.22
Nodes (9): 1. Stack, 2. System overview, 3. Data model (Postgres), 5. Deliverability ("spam reducer") — layers, 6. Security, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor) (+1 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "5. Requirements"
Cohesion: 0.50
Nodes (4): 5. Requirements, P0 — Must-have (v1 ships with these), P1 — Nice-to-have (fast follow), P2 — Future (design for, don't build)

### Community 5 - "4. Sending engine"
Cohesion: 0.50
Nodes (4): 4. Sending engine, Daily cap & warm-up, Sync (every 10 minutes), Tick (every minute)

### Community 6 - "Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan"
Cohesion: 0.50
Nodes (3): Global Constraints, Self-review notes, Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PRD — Vigor Outreach (internal cold-email tool)` connect `PRD — Vigor Outreach (internal cold-email tool)` to `5. Requirements`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Vigor Outreach — Technical Architecture` connect `Vigor Outreach — Technical Architecture` to `PRD — Vigor Outreach (internal cold-email tool)`, `4. Sending engine`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Why does `Review Focus` connect `Review Focus` to `Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._