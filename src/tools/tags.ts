import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerTagTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_tags",
    "List all organizational tags available on the account. Maps to GET /tags.",
    "readonly-owner",
    {},
    async () => client.get("/tags"),
  );

  registerJsonTool(
    server,
    "get_tag",
    "Get details for a single tag. Maps to GET /tags/{id}.",
    "readonly-owner",
    { tag_id: z.string() },
    async ({ tag_id }) => client.get(`/tags/${tag_id}`),
  );

  registerJsonTool(
    server,
    "create_tag",
    "Create a new organizational tag. Maps to POST /tags.",
    "office-ops",
    { name: z.string(), color: z.string().optional() },
    async (args) => client.post("/tags", args),
  );

  registerJsonTool(
    server,
    "update_tag",
    "Rename or recolor an existing tag. Maps to PUT /tags/{id}.",
    "office-ops",
    { tag_id: z.string(), name: z.string().optional(), color: z.string().optional() },
    async ({ tag_id, ...body }) => client.put(`/tags/${tag_id}`, body),
  );

  registerJsonTool(
    server,
    "delete_tag",
    "Delete an unused tag. Maps to DELETE /tags/{id}.",
    "admin",
    { tag_id: z.string() },
    async ({ tag_id }) => client.delete(`/tags/${tag_id}`),
  );
}
