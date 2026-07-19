# Roadmap

This repo — an MCP server for Housecall Pro — is the first in a planned series covering the major CRM/FSM platforms used by pest control (and adjacent field service) businesses in the US and UK.

## Why start with Housecall Pro

HCP has a genuinely public, well-documented REST API (no NDA or partner approval needed to read the docs or build against it with your own API key), a large install base among pest control operators, and a clean-enough resource model (customers, jobs, estimates, invoices, employees) to serve as a solid template for the rest of the series.

## Platform research so far

We checked each major US/UK pest control CRM/FSM against one hard requirement: **the vendor's API reference has to be genuinely public** — readable without logging in, paying a setup fee, or being an approved partner. A platform we can't build from public docs is a non-starter for this series regardless of how popular it is.

- **PestPac** (WorkWave) — the largest dedicated pest control CRM by customer count (WorkWave claims 4,000+), but its API docs are login-gated behind a paid developer account. **Blocked** until that changes or someone gets us access.
- **Service Fusion** — API restricted to Pro-plan subscribers; the docs site itself failed to render when we checked it directly. **Blocked/disqualified.**
- **FieldRoutes** (ServiceTitan) — fully public, no-login API reference at `fieldroutes.dev/documentation`, and the deepest pest-control-specific data model we found (chemicals, chemical use, routes, route stops). Backed by ServiceTitan, one of the largest vendors in the space. **Cleared — this is CRM #3.**
- **GorillaDesk** — fully public OpenAPI spec, but a small one (9 operations: company, users, customers, notes, phone types — no jobs/scheduling/invoicing yet). Reportedly the fastest-growing dedicated platform (40%+ YoY revenue growth reported in 2024 and 2025). **Cleared, shipped honestly small** — see the [backcrew-mcp-gorilladesk](https://github.com/jayson-svg/backcrew-mcp-gorilladesk) repo.
- **Briostack** — fully public OpenAPI 3.1 spec, ~79 operations. Smaller reviewer footprint than FieldRoutes/PestPac. **Cleared, strong candidate for CRM #4.**
- **PocoMOS** — no public developer documentation found at all. **Unresolved**, revisit later.
- **ServiceM8** (not pest-specific, but widely used by pest control operators especially in the UK/AU) — fully public, mature API docs, and already documents its own MCP server. **Bonus candidate**, worth a dedicated build even though it's a general trades platform, not a pest-control-branded one.
- **Commusoft** (UK) — fully public docs on Apiary. **Strongest UK-specific candidate** found so far, though also general FSM rather than pest-specific.
- **Fieldwork**, **BigChange** — not yet fully evaluated for public API access.

None of the size/market-share numbers above are rigorous — this space doesn't have clean public market data. Review counts on G2/Capterra were used as a rough proxy, not a real measurement.

## The pattern, if you want to build the next one yourself

Each server in this series should follow the same shape so they stay easy to jump between:

1. **Read the target platform's *public* API documentation directly.** Don't build from a live account or another open-source project's code — build from the vendor's own docs, so the implementation is independently correct and doesn't inherit anyone else's mistakes (or license obligations).
2. **Verify the docs are actually public before committing to a target.** Check the real developer/reference portal, not just the marketing page — PestPac and Service Fusion both looked promising from marketing copy alone and turned out to be gated.
3. **One Node/TypeScript MCP server, stdio transport**, using `@modelcontextprotocol/sdk` + `zod`. One server per platform.
4. **One file per resource domain** under `src/tools/` (customers, jobs, invoices, etc.), each self-contained: its own Zod schemas, its own `registerXTools(server, client)` export, wired into `src/index.ts`.
5. **A thin, shared HTTP client** (`src/client.ts`) that only knows about auth headers and error shaping — no business logic.
6. **No credentials required to explore the repo.** The server should start and answer `tools/list` with zero configuration; credentials should only be required at the moment a tool actually calls the live API.
7. **Read-only by default, with tiered write access — a real architectural default, not just a docs warning.** Every tool declares a tier: `readonly-owner` (lookups only), `office-ops` (everyday create/update — no deletes, no voids, no locking, no webhooks/integration config), or `admin` (everything). A mode flag (`<PLATFORM>_MCP_MODE=read_only`, the shipped default) and a profile flag (`<PLATFORM>_MCP_PROFILE`) together decide which tools actually get registered with the MCP server at startup — tools above the allowed tier are never exposed, not just hidden or flagged as risky. An invalid or missing profile value always falls back to the safest tier, never the most permissive. Housecall Pro (`HCP_MCP_MODE` / `HCP_MCP_PROFILE`) is the reference implementation of this — see its README's [How this keeps you safe by default](README.md#how-this-keeps-you-safe-by-default) section and `src/toolkit.ts`.
8. **No BackCrew business-logic tools in these open repos.** These servers stay scoped to honest, direct API access — one tool per vendor API operation. Things like a prioritized receivables/collections queue, technician capacity analysis, or automated escalation rules are a proprietary layer that BackCrew builds on top of this open layer for paying clients, and intentionally does not live in these public repos. If you're building the next platform in this series, resist the urge to add "smart" aggregate tools here — keep it to what the vendor's API actually exposes.
9. **README structure**: friendly plain-language explainer up top (no coding background assumed) → clear separation of read vs. write actions, with a visible warning before the write section → setup → client config → usage examples → a short "test safely" section → a "For developers" section for the technical reference → BackCrew CTA, kept clearly separated from the technical docs so the repo reads as useful-first, pitch-second.
10. **Be honest about scope.** If a platform's public API is small (like GorillaDesk's) or a domain isn't covered, say so plainly in the README instead of implying broader coverage than actually exists.

## Status

| Platform | Status |
| --- | --- |
| Housecall Pro | ✅ Shipped — [backcrew-mcp](https://github.com/jayson-svg/backcrew-mcp) (74 tools, read-only default + tiered profiles) |
| GorillaDesk | ✅ Shipped — [backcrew-mcp-gorilladesk](https://github.com/jayson-svg/backcrew-mcp-gorilladesk) (9 tools, honestly scoped) |
| FieldRoutes | 🔨 In progress (CRM #3) — built with the tiered-profile architecture from the start |
| Briostack | Not started — public spec confirmed, strong candidate for CRM #4 |
| ServiceM8 | Not started — bonus candidate, not pest-specific but widely used by pest control operators, mature public API |
| Commusoft | Not started — strongest UK-specific candidate found so far |
| PestPac | Blocked — API docs require paid/approved-developer access, no public reference |
| Service Fusion | Blocked — API restricted to Pro-plan subscribers, docs site inaccessible |
| PocoMOS | Unresolved — no public developer docs found |
| Fieldwork, BigChange | Not yet evaluated |
