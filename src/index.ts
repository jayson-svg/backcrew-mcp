#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { HousecallProClient } from "./client.js";
import { registerCustomerTools } from "./tools/customers.js";
import { registerJobTools } from "./tools/jobs.js";
import { registerEmployeeTools } from "./tools/employees.js";
import { registerEstimateTools } from "./tools/estimates.js";
import { registerAppointmentTools } from "./tools/appointments.js";
import { registerInvoiceTools } from "./tools/invoices.js";
import { registerJobTypeTools } from "./tools/jobTypes.js";
import { registerLeadTools } from "./tools/leads.js";
import { registerMaterialTools } from "./tools/materials.js";
import { registerCompanyTools } from "./tools/company.js";
import { registerTagTools } from "./tools/tags.js";
import { registerWebhookTools } from "./tools/webhooks.js";

const apiKey = process.env.HOUSECALL_PRO_API_KEY ?? "";
const companyId = process.env.HOUSECALL_PRO_COMPANY_ID || undefined;

const server = new McpServer({
  name: "backcrew-housecall-pro-mcp",
  version: "0.1.0",
});

const client = new HousecallProClient(apiKey, companyId);

registerCustomerTools(server, client);
registerJobTools(server, client);
registerEmployeeTools(server, client);
registerEstimateTools(server, client);
registerAppointmentTools(server, client);
registerInvoiceTools(server, client);
registerJobTypeTools(server, client);
registerLeadTools(server, client);
registerMaterialTools(server, client);
registerCompanyTools(server, client);
registerTagTools(server, client);
registerWebhookTools(server, client);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  const mode = process.env.HCP_MCP_MODE ?? "read_only";
  const profile = process.env.HCP_MCP_PROFILE ?? "readonly-owner";
  console.error(
    `BackCrew Housecall Pro MCP server running on stdio (HCP_MCP_MODE=${mode}, HCP_MCP_PROFILE=${profile})`,
  );
}

main().catch((error) => {
  console.error("Fatal error starting BackCrew Housecall Pro MCP server:", error);
  process.exit(1);
});
