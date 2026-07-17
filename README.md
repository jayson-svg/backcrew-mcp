# BackCrew Housecall Pro MCP Server

An open-source [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server for [Housecall Pro](https://www.housecallpro.com/), the field service management (FSM) platform used by a huge share of pest control, HVAC, plumbing, and lawn care operators. Point Claude, ChatGPT, Cursor, or any other MCP-compatible client at your Housecall Pro account and manage customers, jobs, estimates, invoices, and more using plain language instead of clicking through the HCP web app.

Built by **[BackCrew](#built-by-backcrew)** as the first entry in a series of open MCP servers for the CRMs and FSM platforms that run the pest control industry.

> New to MCP? Jump to [What is an MCP server, and why does a CRM need one?](#what-is-an-mcp-server-and-why-does-a-crm-need-one)

---

## Contents

- [What is an MCP server, and why does a CRM need one?](#what-is-an-mcp-server-and-why-does-a-crm-need-one)
- [What this server does](#what-this-server-does)
- [Tool reference](#tool-reference)
- [Setup](#setup)
- [Connecting it to an MCP client](#connecting-it-to-an-mcp-client)
- [Usage examples](#usage-examples)
- [Project layout](#project-layout)
- [Notes on the Housecall Pro API](#notes-on-the-housecall-pro-api)
- [Roadmap](#roadmap)
- [Built by BackCrew](#built-by-backcrew)
- [License](#license)

## What is an MCP server, and why does a CRM need one?

The Model Context Protocol is an open standard for connecting an LLM to external tools and data. An MCP **server** exposes a set of typed "tools" (think: functions with a name, a description, and a schema for their arguments); an MCP **client** — Claude Desktop, Claude Code, ChatGPT, Cursor, etc. — reads that tool list and lets the model call them mid-conversation.

Concretely, that means once this server is running, you can ask your AI assistant things like:

> "Find the customer named Dana Ruiz and pull up any jobs scheduled this week."
>
> "Create a follow-up job for the termite inspection at 42 Birch Ave, same address as the invoice we just closed."
>
> "Which invoices are still unpaid from last month?"

...and it will call the right combination of `list_customers`, `get_job`, `create_job`, `list_invoices`, etc. behind the scenes, instead of you tabbing over to the HCP dashboard and clicking through filters by hand.

For a CRM/FSM specifically, this matters because that data — customers, addresses, service history, schedules, invoices — is exactly the context an AI assistant needs to be useful for the day-to-day of running a service business. A generic chatbot can't see any of it. An MCP server is the bridge.

## What this server does

This is a single Node/TypeScript MCP server (stdio transport) that wraps the [Housecall Pro Public API](https://docs.housecallpro.com), organized into one tool per API operation, grouped internally by domain:

| Domain | Covers |
| --- | --- |
| Customers | Search/list, get, create, update, service addresses |
| Jobs | Full lifecycle — create, schedule, dispatch, line items, materials, notes, tags, attachments, links, locking |
| Job Appointments | Create, reschedule, cancel, confirm |
| Estimates | List, get, create, option notes |
| Invoices | List, get, generate from a job, send, void |
| Employees | List and look up field techs / office admins |
| Leads | List, get, create, update, notes, lead sources |
| Materials & Price Book | Materials, categories, price book services, price forms |
| Company & Scheduling | Company info, technician schedule, calendar events |
| Tags | List, create, update, delete |
| Webhooks | List, create, update, delete event subscriptions |

74 tools in total. Every tool is a thin, typed wrapper around one Housecall Pro API endpoint — see [Tool reference](#tool-reference) for how to inspect the full list, and [src/tools/](src/tools) for the source.

**You don't need a Housecall Pro account to read the code, build it, or see the full tool list.** The server starts and responds to `tools/list` with zero configuration — it only asks for `HOUSECALL_PRO_API_KEY` once a tool actually tries to call the live API. That's on purpose: this repo is meant to be readable and demoable as a reference implementation, not just a working plugin for people who already have an HCP account.

## Tool reference

The fastest way to see exact input/output schemas is to run the server and call `tools/list` from any MCP client — every tool's description includes the HTTP method and path it maps to (e.g. `Maps to GET /jobs/{id}/line_items.`). If you'd rather read source, each domain lives in its own file under [`src/tools/`](src/tools), and the request/response shapes are defined right next to the API call.

## Setup

### Prerequisites

- Node.js 18+
- A Housecall Pro account on the MAX or XL plan (only required to call the *live* API — not to build or explore this repo)

### Install

```bash
git clone https://github.com/jayson-svg/backcrew-mcp.git
cd backcrew-mcp
npm install
npm run build
```

### Get a Housecall Pro API key

Housecall Pro authenticates API requests with an API key (or OAuth 2.0, for verified integration partners — most people should use the API key).

1. Log into your Housecall Pro account
2. Go to **App Store → API Key Management → Generate**
3. Copy the generated key

Full details: [Housecall Pro API authentication docs](https://docs.housecallpro.com).

### Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

```bash
HOUSECALL_PRO_API_KEY=your_key_here

# Optional — only needed for multi-location accounts scoping requests
# to one location:
HOUSECALL_PRO_COMPANY_ID=
```

## Connecting it to an MCP client

### Claude Desktop / Claude Code

Add this to your MCP client's config (for Claude Desktop, `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "housecall-pro": {
      "command": "node",
      "args": ["/absolute/path/to/backcrew-mcp/dist/index.js"],
      "env": {
        "HOUSECALL_PRO_API_KEY": "your_key_here"
      }
    }
  }
}
```

Restart the client and you should see the Housecall Pro tools show up alongside any others you have configured.

Any other MCP-compatible client (Cursor, Windsurf, custom agents built on the [MCP SDK](https://modelcontextprotocol.io), etc.) works the same way — this server speaks standard stdio MCP, so there's nothing HCP- or Claude-specific about how you wire it in.

## Usage examples

Once connected, you can ask your assistant things like:

- "Show me all customers created in the last 30 days"
- "Create a customer named John Doe with address 123 Main St, Austin TX"
- "Schedule a job for that customer next Tuesday at 9am and dispatch it to Mike"
- "Add a line item for a quarterly pest treatment at $89"
- "List every unpaid invoice for this customer"
- "Tag that job as 'termite' and add a note that the crawl space is locked — call ahead"

## Project layout

```
src/
  index.ts          Server entrypoint — registers every tool group and starts stdio transport
  client.ts          Minimal fetch-based Housecall Pro API client (auth headers, error handling)
  toolkit.ts          Shared helper that wires a Zod input schema + handler into an MCP tool
  tools/
    customers.ts
    jobs.ts
    employees.ts
    estimates.ts
    appointments.ts
    invoices.ts
    jobTypes.ts
    leads.ts
    materials.ts
    company.ts
    tags.ts
    webhooks.ts
```

Each `tools/*.ts` file is self-contained: it defines its own Zod schemas and registers its own tools against the shared `HousecallProClient`. Adding a new tool means adding one `registerJsonTool(...)` call in the relevant file — no other file needs to change.

## Notes on the Housecall Pro API

- Base URL: `https://api.housecallpro.com`
- Auth header: `Authorization: Token <api_key>` (API key) or `Authorization: Bearer <token>` (OAuth 2.0, integration partners only)
- Rate limits apply; a `429` response includes a `RateLimit-Reset` header with the epoch time the limit resets
- Full reference: [docs.housecallpro.com](https://docs.housecallpro.com)

This server was built by reading Housecall Pro's public API documentation directly — not by reverse-engineering another project's code. If you spot a field or endpoint that's drifted from what HCP actually returns, please open an issue or PR; the public docs are the source of truth.

## Roadmap

This is the first of a planned series of MCP servers, one per major pest control CRM/FSM used in the US and UK. See [ROADMAP.md](ROADMAP.md) for what's next and for notes on the pattern used here, so it's easy to replicate for the next platform.

## Built by BackCrew

This repo is free, open source, and meant to be genuinely useful on its own — clone it, read it, run it, fork it for your own stack.

It's also a demo of the kind of work **BackCrew** does: we build integrations, automations, and AI tooling for pest control and field service businesses. If you'd rather not stand this up and maintain it yourself — or you want it extended (custom tools, a hosted version, wired into your own internal systems, another CRM entirely) — that's a done-for-you engagement we take on.

**Want this done for you?** Reach out: **[hello@backcrew.io](mailto:hello@backcrew.io)** *(placeholder — update with your real contact)*

No pressure either way — the code above works standalone.

## License

[MIT](LICENSE)
