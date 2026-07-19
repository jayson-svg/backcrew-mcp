# BackCrew Housecall Pro MCP Server

This project lets you talk to your [Housecall Pro](https://www.housecallpro.com/) account in plain English through an AI assistant like Claude — instead of clicking around the Housecall Pro website, you can just ask for what you need.

Built by **[BackCrew](#built-by-backcrew)** — the first in a series of free tools like this for the software pest control companies use every day.

> Not a developer? That's fine. Read the next section first — it explains everything in plain language, including what all the technical terms mean.

---

## Contents

- [What does this actually do?](#what-does-this-actually-do)
- [Some words you'll see, explained](#some-words-youll-see-explained)
- [What this tool can do in Housecall Pro](#what-this-tool-can-do-in-housecall-pro)
- [How to set it up](#how-to-set-it-up)
- [Connecting it to Claude](#connecting-it-to-claude)
- [Things you can try asking](#things-you-can-try-asking)
- [For developers](#for-developers)
- [What's next](#whats-next)
- [Built by BackCrew](#built-by-backcrew)
- [License](#license)

## What does this actually do?

Normally, if you want to look up a customer, schedule a job, or check an unpaid invoice in Housecall Pro, you open the Housecall Pro website or app and click through it yourself.

This tool gives an AI assistant (like Claude) permission to do that clicking for you — but instead of clicking, you just type or say what you want in plain English, like:

> "Find the customer named Dana Ruiz and show me any jobs scheduled for her this week."
>
> "Schedule a follow-up job at 42 Birch Ave for next Tuesday morning."
>
> "Which invoices are still unpaid from last month?"

The AI reads your request, figures out which action in Housecall Pro matches it, and does it — pulling up the customer, creating the job, checking the invoices — and gives you the answer back in plain English too.

This only works with Housecall Pro. It doesn't connect to any other software, and it can't do anything in your Housecall Pro account beyond what you ask it to.

## Some words you'll see, explained

You don't need to know how any of this works to use it, but you'll see these words come up, so here's what they mean:

- **API** — short for "Application Programming Interface." Think of it as a locked door into Housecall Pro's data that only software (not a person clicking a mouse) can open. This project is one of the "keys" that opens that door, so an AI can read and update your data directly instead of needing a screen to click on.
- **MCP** — short for "Model Context Protocol." This is the standard way an AI assistant like Claude is told "here are the specific actions you're allowed to take, and here's how to take them." This project speaks that standard, which is why it can plug into Claude (and similar AI tools) without any custom work.
- **Server** — in this context, just means "a small program that sits between Claude and Housecall Pro, translating requests back and forth." You run it once and leave it running in the background; you never interact with it directly.
- **Repo** (short for "repository") — the folder of code for this whole project. When people say "clone the repo," they mean "download a copy of this project onto your computer."
- **Token** / **API key** — a long, private password-like code that proves to Housecall Pro that a request is really coming from you and your account, not a stranger. You'll generate one from inside your own Housecall Pro account (steps below) and never share it with anyone.
- **Terminal** — a plain-text window on your computer where you type commands instead of clicking buttons. Setup for this project involves a handful of terminal commands, listed step-by-step below.

## What this tool can do in Housecall Pro

It can work with everything below. "Tool" here just means one specific action the AI is allowed to take — like "look up a customer" or "create a job."

| What it covers | Examples of what it can do |
| --- | --- |
| Customers | Look up, search, add, and update customer records and their addresses |
| Jobs | Create jobs, schedule them, assign a technician, add line items and materials, add notes, attach files |
| Appointments | Create, reschedule, cancel, and confirm appointment times |
| Estimates | Look up and create estimates |
| Invoices | Look up invoices, generate one from a job, send it, or void it |
| Employees | Look up your technicians and office staff |
| Leads | Track and update leads, and see where they came from |
| Materials & pricing | Look up your price book, materials, and services |
| Company info & schedule | See your company details, technician schedules, and calendar |
| Tags | Add, edit, and remove tags |
| Webhooks | Set up notifications for events in your account (technical — see [For developers](#for-developers)) |

That's 74 individual actions in total, covering the day-to-day of running jobs through Housecall Pro.

**You don't need a Housecall Pro account just to look at this project or try it out.** It only asks you for your Housecall Pro login information the moment it actually needs to fetch or change real data.

## How to set it up

You'll need two things first:

- A computer with [Node.js](https://nodejs.org) installed (this is free software that lets your computer run this project — if you're not sure whether you have it, the first command below will tell you)
- A Housecall Pro account on the MAX or XL plan (only needed once you're ready to connect to your *real* account — not needed to download and look at the project)

### Step 1: Download the project

Open a terminal and type:

```bash
git clone https://github.com/jayson-svg/backcrew-mcp.git
cd backcrew-mcp
npm install
npm run build
```

Each line does one thing: the first downloads the project, the second moves into its folder, the third installs what it needs to run, and the fourth gets it ready to use.

### Step 2: Get your Housecall Pro key

This is the "password" mentioned above (a token) that lets this tool act on your behalf.

1. Log into your Housecall Pro account
2. Go to **App Store → API Key Management → Generate**
3. Copy the key it gives you — you'll paste it in the next step

Housecall Pro's own instructions for this step are here: [Housecall Pro API docs](https://docs.housecallpro.com).

### Step 3: Save your key

Back in the terminal, in the project folder, type:

```bash
cp .env.example .env
```

This makes a new file called `.env` for storing your key. Open that file in any text editor and paste your key in like this:

```bash
HOUSECALL_PRO_API_KEY=paste_your_key_here
```

Save the file. Keep this file private — anyone with your key can access your Housecall Pro data.

## Connecting it to Claude

### Claude Desktop / Claude Code

Open Claude's settings file (for Claude Desktop, this is `claude_desktop_config.json`) and add this:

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

Replace `/absolute/path/to/backcrew-mcp` with wherever you downloaded the project on your computer.

Restart Claude. You should now see Housecall Pro show up as something Claude can use.

This also works with other AI tools that support MCP (Cursor, Windsurf, and others) — the setup step is basically the same for all of them.

## Things you can try asking

Once it's connected, here are some things you could say to Claude:

- "Show me all customers created in the last 30 days"
- "Set up a new account for Maria Alvarez at 918 Sycamore Court, Round Rock TX, and tag her as a referral from Dave"
- "Schedule a job for that customer next Tuesday at 9am and dispatch it to Mike"
- "Add a line item for a quarterly pest treatment at $89"
- "List every unpaid invoice for this customer"
- "Tag that job as 'termite' and add a note that the crawl space is locked — call ahead"

## For developers

Everything below this point assumes a coding background.

### Tool reference

Run the server and call `tools/list` from any MCP client to see exact input/output schemas — every tool's description includes the HTTP method and path it maps to (e.g. `Maps to GET /jobs/{id}/line_items.`). Each domain lives in its own file under [`src/tools/`](src/tools), and the request/response shapes are defined right next to the API call.

### Project layout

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

### Notes on the Housecall Pro API

- Base URL: `https://api.housecallpro.com`
- Auth header: `Authorization: Token <api_key>` (API key) or `Authorization: Bearer <token>` (OAuth 2.0, integration partners only)
- Rate limits apply; a `429` response includes a `RateLimit-Reset` header with the epoch time the limit resets
- Full reference: [docs.housecallpro.com](https://docs.housecallpro.com)

This server was built by reading Housecall Pro's public API documentation directly — not by reverse-engineering another project's code. If you spot a field or endpoint that's drifted from what HCP actually returns, please open an issue or PR; the public docs are the source of truth.

## What's next

This is the first of a planned series of tools like this, one per major piece of software pest control companies in the US and UK use to run their business. See [ROADMAP.md](ROADMAP.md) for what's coming next.

## Built by BackCrew

This project is free and open for anyone to use, copy, or build on — that's the whole point.

It's also a sample of the kind of work **BackCrew** does: we build tools, automations, and AI setups like this one for pest control and field service businesses. If you like what this does but don't want to set it up and maintain it yourself, or you want something built specifically for how your business runs, that's exactly the kind of project we take on.

**Want this set up for you?** Reach out: **[jayson@backcrew.co](mailto:jayson@backcrew.co)**

No pressure either way — everything above works on its own, for free.

## License

[MIT](LICENSE)
