import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerJobTypeTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_job_types",
    "List the service/job types configured for the company (e.g. Termite Inspection, Quarterly Treatment). Maps to GET /job_types.",
    {},
    async () => client.get("/job_types"),
  );
}
