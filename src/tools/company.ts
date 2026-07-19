import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerCompanyTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "get_company",
    "Get the connected company's business info and settings. Maps to GET /company.",
    "readonly-owner",
    {},
    async () => client.get("/company"),
  );

  registerJsonTool(
    server,
    "get_schedule",
    "Get technician schedules and availability for a date range. Maps to GET /schedule.",
    "readonly-owner",
    {
      start_date: z.string().describe("ISO 8601 date"),
      end_date: z.string().describe("ISO 8601 date"),
      employee_ids: z.array(z.string()).optional(),
    },
    async (args) => client.get("/schedule", args),
  );

  registerJsonTool(
    server,
    "list_events",
    "List calendar events and scheduling conflicts. Maps to GET /events.",
    "readonly-owner",
    {
      start_date: z.string().optional().describe("ISO 8601 date"),
      end_date: z.string().optional().describe("ISO 8601 date"),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
    },
    async (args) => client.get("/events", args),
  );
}
