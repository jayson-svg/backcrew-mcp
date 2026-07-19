import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerCustomerTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_customers",
    "List customers, with optional search, sorting and pagination. Maps to GET /customers.",
    "readonly-owner",
    {
      q: z.string().optional().describe("Search by name, email, mobile number, or address"),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
      sort_by: z.string().optional().describe("Customer attribute to sort by, e.g. created_at"),
      sort_direction: z.enum(["asc", "desc"]).optional(),
      expand: z
        .array(z.enum(["attachments", "do_not_service"]))
        .optional()
        .describe("Extra fields to include in the response"),
    },
    async (args) => client.get("/customers", { ...args, expand: args.expand }),
  );

  registerJsonTool(
    server,
    "get_customer",
    "Get a single customer by ID. Maps to GET /customers/{id}.",
    "readonly-owner",
    { customer_id: z.string() },
    async ({ customer_id }) => client.get(`/customers/${customer_id}`),
  );

  registerJsonTool(
    server,
    "create_customer",
    "Create a new customer. Maps to POST /customers.",
    "office-ops",
    {
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      email: z.string().optional(),
      mobile_number: z.string().optional(),
      home_number: z.string().optional(),
      work_number: z.string().optional(),
      company_name: z.string().optional(),
      notifications_enabled: z.boolean().optional(),
      lead_source: z.string().optional(),
      notes: z.string().optional(),
      tags: z.array(z.string()).optional(),
      addresses: z
        .array(
          z.object({
            street: z.string().optional(),
            street_line_2: z.string().optional(),
            city: z.string().optional(),
            state: z.string().optional(),
            zip: z.string().optional(),
            country: z.string().optional(),
          }),
        )
        .optional()
        .describe("Service addresses to create alongside the customer"),
    },
    async (args) => client.post("/customers", args),
  );

  registerJsonTool(
    server,
    "update_customer",
    "Update an existing customer. Maps to PUT /customers/{id}.",
    "office-ops",
    {
      customer_id: z.string(),
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      email: z.string().optional(),
      mobile_number: z.string().optional(),
      home_number: z.string().optional(),
      work_number: z.string().optional(),
      company_name: z.string().optional(),
      notifications_enabled: z.boolean().optional(),
      lead_source: z.string().optional(),
      notes: z.string().optional(),
      tags: z.array(z.string()).optional(),
    },
    async ({ customer_id, ...body }) => client.put(`/customers/${customer_id}`, body),
  );

  registerJsonTool(
    server,
    "list_customer_addresses",
    "List all service addresses for a customer. Maps to GET /customers/{id}/addresses.",
    "readonly-owner",
    { customer_id: z.string() },
    async ({ customer_id }) => client.get(`/customers/${customer_id}/addresses`),
  );

  registerJsonTool(
    server,
    "create_customer_address",
    "Add a new service address to a customer. Maps to POST /customers/{id}/addresses.",
    "office-ops",
    {
      customer_id: z.string(),
      street: z.string(),
      street_line_2: z.string().optional(),
      city: z.string(),
      state: z.string(),
      zip: z.string(),
      country: z.string().optional(),
    },
    async ({ customer_id, ...body }) => client.post(`/customers/${customer_id}/addresses`, body),
  );

  registerJsonTool(
    server,
    "get_customer_address",
    "Get a single address for a customer. Maps to GET /customers/{customer_id}/addresses/{address_id}.",
    "readonly-owner",
    { customer_id: z.string(), address_id: z.string() },
    async ({ customer_id, address_id }) =>
      client.get(`/customers/${customer_id}/addresses/${address_id}`),
  );
}
