import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerInvoiceTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_invoices",
    "List invoices with optional filters for customer and payment status. Maps to GET /invoices.",
    "readonly-owner",
    {
      customer_id: z.string().optional(),
      status: z.string().optional().describe("e.g. draft, sent, paid, void"),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
      sort_by: z.string().optional(),
      sort_direction: z.enum(["asc", "desc"]).optional(),
    },
    async (args) => client.get("/invoices", args),
  );

  registerJsonTool(
    server,
    "get_invoice",
    "Get full details for a single invoice, including line items. Maps to GET /invoices/{id}.",
    "readonly-owner",
    { invoice_id: z.string() },
    async ({ invoice_id }) => client.get(`/invoices/${invoice_id}`),
  );

  registerJsonTool(
    server,
    "list_job_invoices",
    "List the invoices generated for a specific job. Maps to GET /jobs/{job_id}/invoices.",
    "readonly-owner",
    { job_id: z.string() },
    async ({ job_id }) => client.get(`/jobs/${job_id}/invoices`),
  );

  registerJsonTool(
    server,
    "create_job_invoice",
    "Generate a new invoice from a job's line items. Maps to POST /jobs/{job_id}/invoices.",
    "office-ops",
    {
      job_id: z.string(),
      due_date: z.string().optional().describe("ISO 8601 date"),
      message: z.string().optional(),
      terms: z.string().optional(),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/invoices`, body),
  );

  registerJsonTool(
    server,
    "send_invoice",
    "Email or text an invoice to the customer. Maps to POST /invoices/{id}/send.",
    "office-ops",
    {
      invoice_id: z.string(),
      message: z.string().optional(),
      channel: z.enum(["email", "sms"]).optional(),
    },
    async ({ invoice_id, ...body }) => client.post(`/invoices/${invoice_id}/send`, body),
  );

  registerJsonTool(
    server,
    "void_invoice",
    "Void an invoice. Maps to PUT /invoices/{id}/void.",
    "admin",
    { invoice_id: z.string(), reason: z.string().optional() },
    async ({ invoice_id, reason }) => client.put(`/invoices/${invoice_id}/void`, { reason }),
  );
}
