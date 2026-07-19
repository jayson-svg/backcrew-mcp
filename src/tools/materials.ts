import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerMaterialTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_materials",
    "List price book materials, optionally filtered by category. Maps to GET /materials.",
    "readonly-owner",
    {
      category_id: z.string().optional(),
      q: z.string().optional(),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
    },
    async (args) => client.get("/materials", args),
  );

  registerJsonTool(
    server,
    "create_material",
    "Create a new material in the price book. Maps to POST /materials.",
    "office-ops",
    {
      name: z.string(),
      category_id: z.string().optional(),
      sku: z.string().optional(),
      unit_cost: z.number().optional(),
      unit_price: z.number().optional(),
      unit: z.string().optional(),
    },
    async (args) => client.post("/materials", args),
  );

  registerJsonTool(
    server,
    "update_material",
    "Update an existing material. Maps to PUT /materials/{id}.",
    "office-ops",
    {
      material_id: z.string(),
      name: z.string().optional(),
      category_id: z.string().optional(),
      sku: z.string().optional(),
      unit_cost: z.number().optional(),
      unit_price: z.number().optional(),
      unit: z.string().optional(),
    },
    async ({ material_id, ...body }) => client.put(`/materials/${material_id}`, body),
  );

  registerJsonTool(
    server,
    "delete_material",
    "Delete a material from the price book. Maps to DELETE /materials/{id}.",
    "admin",
    { material_id: z.string() },
    async ({ material_id }) => client.delete(`/materials/${material_id}`),
  );

  registerJsonTool(
    server,
    "list_material_categories",
    "List the price book's material category hierarchy. Maps to GET /material_categories.",
    "readonly-owner",
    {},
    async () => client.get("/material_categories"),
  );

  registerJsonTool(
    server,
    "list_price_book_services",
    "List billable services configured in the price book. Maps to GET /price_book_services.",
    "readonly-owner",
    {
      category_id: z.string().optional(),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
    },
    async (args) => client.get("/price_book_services", args),
  );

  registerJsonTool(
    server,
    "list_price_forms",
    "List price book form templates used to build estimates and invoices. Maps to GET /price_forms.",
    "readonly-owner",
    {},
    async () => client.get("/price_forms"),
  );
}
