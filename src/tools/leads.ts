import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerLeadTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_leads",
    "List prospective-work leads with optional filters. Maps to GET /leads.",
    "readonly-owner",
    {
      customer_id: z.string().optional(),
      lead_source_id: z.string().optional(),
      status: z.string().optional(),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
    },
    async (args) => client.get("/leads", args),
  );

  registerJsonTool(
    server,
    "get_lead",
    "Get full details for a single lead. Maps to GET /leads/{id}.",
    "readonly-owner",
    { lead_id: z.string() },
    async ({ lead_id }) => client.get(`/leads/${lead_id}`),
  );

  registerJsonTool(
    server,
    "create_lead",
    "Create a lead for a customer (the customer must already exist or be created first). Maps to POST /leads.",
    "office-ops",
    {
      customer_id: z.string(),
      address_id: z.string().optional(),
      lead_source_id: z.string().optional(),
      note: z.string().optional(),
    },
    async (args) => client.post("/leads", args),
  );

  registerJsonTool(
    server,
    "update_lead",
    "Update a lead's status or details. Maps to PUT /leads/{id}.",
    "office-ops",
    {
      lead_id: z.string(),
      status: z.string().optional(),
      note: z.string().optional(),
    },
    async ({ lead_id, ...body }) => client.put(`/leads/${lead_id}`, body),
  );

  registerJsonTool(
    server,
    "add_lead_note",
    "Add a note to a lead. Maps to POST /leads/{id}/notes.",
    "office-ops",
    { lead_id: z.string(), note: z.string() },
    async ({ lead_id, note }) => client.post(`/leads/${lead_id}/notes`, { note }),
  );

  registerJsonTool(
    server,
    "delete_lead_note",
    "Delete a note from a lead. Maps to DELETE /leads/{id}/notes/{note_id}.",
    "admin",
    { lead_id: z.string(), note_id: z.string() },
    async ({ lead_id, note_id }) => client.delete(`/leads/${lead_id}/notes/${note_id}`),
  );

  registerJsonTool(
    server,
    "list_lead_sources",
    "List the configured lead sources (e.g. Google Ads, Referral, Door Hanger). Maps to GET /lead_sources.",
    "readonly-owner",
    {},
    async () => client.get("/lead_sources"),
  );
}
