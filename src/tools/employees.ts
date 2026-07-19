import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerEmployeeTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_employees",
    "List employees (field techs and office admins), with optional filters. Maps to GET /employees.",
    "readonly-owner",
    {
      q: z.string().optional().describe("Search by name, email, or phone"),
      is_active: z.boolean().optional(),
      role: z.string().optional(),
      tags: z.array(z.string()).optional(),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
      sort_by: z.string().optional(),
      sort_direction: z.enum(["asc", "desc"]).optional(),
    },
    async (args) => client.get("/employees", args),
  );

  registerJsonTool(
    server,
    "get_employee",
    "Get full profile details for a single employee. Maps to GET /employees/{id}.",
    "readonly-owner",
    { employee_id: z.string() },
    async ({ employee_id }) => client.get(`/employees/${employee_id}`),
  );
}
