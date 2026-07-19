import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerEstimateTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_estimates",
    "List estimates with optional filters for customer, employee, status and date range. Maps to GET /estimates.",
    "readonly-owner",
    {
      customer_id: z.string().optional(),
      employee_id: z.string().optional(),
      status: z.string().optional().describe("e.g. pending, approved, declined"),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
      sort_by: z.string().optional(),
      sort_direction: z.enum(["asc", "desc"]).optional(),
    },
    async (args) => client.get("/estimates", args),
  );

  registerJsonTool(
    server,
    "get_estimate",
    "Get full details for a single estimate, including its options. Maps to GET /estimates/{id}.",
    "readonly-owner",
    { estimate_id: z.string() },
    async ({ estimate_id }) => client.get(`/estimates/${estimate_id}`),
  );

  registerJsonTool(
    server,
    "create_estimate",
    "Create a new estimate for a customer. Maps to POST /estimates.",
    "office-ops",
    {
      customer_id: z.string(),
      address_id: z.string().optional(),
      lead_source: z.string().optional(),
      note_to_customer: z.string().optional(),
      scheduled_start: z.string().optional().describe("ISO 8601 timestamp"),
      scheduled_end: z.string().optional().describe("ISO 8601 timestamp"),
      employee_ids: z.array(z.string()).optional(),
    },
    async (args) => client.post("/estimates", args),
  );

  registerJsonTool(
    server,
    "create_estimate_option_note",
    "Add an internal note to a specific estimate option. Maps to POST /estimates/{id}/options/{option_id}/notes.",
    "office-ops",
    { estimate_id: z.string(), option_id: z.string(), note: z.string() },
    async ({ estimate_id, option_id, note }) =>
      client.post(`/estimates/${estimate_id}/options/${option_id}/notes`, { note }),
  );

  registerJsonTool(
    server,
    "delete_estimate_option_note",
    "Delete a note from an estimate option. Maps to DELETE /estimates/{id}/options/{option_id}/notes/{note_id}.",
    "admin",
    { estimate_id: z.string(), option_id: z.string(), note_id: z.string() },
    async ({ estimate_id, option_id, note_id }) =>
      client.delete(`/estimates/${estimate_id}/options/${option_id}/notes/${note_id}`),
  );
}
