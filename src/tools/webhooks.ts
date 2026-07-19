import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

// Webhook configuration is an integration/engineering concern, not a normal
// office task — every tool here is admin-tier, including reads, so it never
// shows up under readonly-owner or office-ops profiles.
export function registerWebhookTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_webhooks",
    "List webhook subscriptions configured for this account. Maps to GET /webhooks.",
    "admin",
    {},
    async () => client.get("/webhooks"),
  );

  registerJsonTool(
    server,
    "create_webhook",
    "Subscribe a URL to receive Housecall Pro event notifications (e.g. job.scheduled, invoice.paid). Maps to POST /webhooks.",
    "admin",
    {
      url: z.string().describe("HTTPS endpoint that will receive the webhook payload"),
      events: z
        .array(z.string())
        .describe("Event types to subscribe to, e.g. job.created, job.completed, estimate.won"),
    },
    async (args) => client.post("/webhooks", args),
  );

  registerJsonTool(
    server,
    "update_webhook",
    "Update the URL or subscribed events for an existing webhook. Maps to PUT /webhooks/{id}.",
    "admin",
    {
      webhook_id: z.string(),
      url: z.string().optional(),
      events: z.array(z.string()).optional(),
    },
    async ({ webhook_id, ...body }) => client.put(`/webhooks/${webhook_id}`, body),
  );

  registerJsonTool(
    server,
    "delete_webhook",
    "Remove a webhook subscription. Maps to DELETE /webhooks/{id}.",
    "admin",
    { webhook_id: z.string() },
    async ({ webhook_id }) => client.delete(`/webhooks/${webhook_id}`),
  );
}
