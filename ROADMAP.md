# Roadmap

This repo — an MCP server for Housecall Pro — is the first in a planned series covering the major CRM/FSM platforms used by pest control (and adjacent field service) businesses in the US and UK.

## Why start with Housecall Pro

HCP has a genuinely public, well-documented REST API (no NDA or partner approval needed to read the docs or build against it with your own API key), a large install base among pest control operators, and a clean-enough resource model (customers, jobs, estimates, invoices, employees) to serve as a solid template for the rest of the series.

## Planned next platforms

Rough order, not committed — subject to change based on demand:

- **PestPac** (WorkWave) — the largest dedicated pest control vertical CRM in the US
- **Fieldwork** — pest-control-specific FSM, growing UK/US presence
- **Briostack** — pest control CRM/FSM
- **PocoMOS** — pest control FSM
- **Service Fusion** — general FSM, common among smaller pest control operators
- UK-specific platforms (e.g. Big Change, Commusoft) — TBD based on how widely used they are among UK pest control operators

If you run one of these platforms and want it prioritized, [open an issue](https://github.com/jayson-svg/backcrew-mcp) or reach out — see the README's [Built by BackCrew](README.md#built-by-backcrew) section.

## The pattern, if you want to build the next one yourself

Each server in this series should follow the same shape so they stay easy to jump between:

1. **Read the target platform's *public* API documentation directly.** Don't build from a live account or another open-source project's code — build from the vendor's own docs, so the implementation is independently correct and doesn't inherit anyone else's mistakes (or license obligations).
2. **One Node/TypeScript MCP server, stdio transport**, using `@modelcontextprotocol/sdk` + `zod`. Not a `tool()` per platform-config, one server per platform.
3. **One file per resource domain** under `src/tools/` (customers, jobs, invoices, etc.), each self-contained: its own Zod schemas, its own `registerXTools(server, client)` export, wired into `src/index.ts`.
4. **A thin, shared HTTP client** (`src/client.ts`) that only knows about auth headers and error shaping — no business logic.
5. **No credentials required to explore the repo.** The server should start and answer `tools/list` with zero configuration; credentials should only be required at the moment a tool actually calls the live API. This keeps the repo usable as a reference/tutorial for people who don't have (or don't want to risk using) a production account just to see how it works.
6. **README structure**: MCP explainer → tool table → setup → client config → usage examples → BackCrew CTA. Keep the CTA section clearly separated from the technical docs so the repo reads as useful-first, pitch-second.

## Status

| Platform | Status |
| --- | --- |
| Housecall Pro | ✅ Shipped (this repo) |
| PestPac | Not started |
| Fieldwork | Not started |
| Briostack | Not started |
| PocoMOS | Not started |
| Service Fusion | Not started |
