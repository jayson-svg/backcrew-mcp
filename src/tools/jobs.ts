import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerJobTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_jobs",
    "List jobs with optional filters for customer, employee, status and date range. Maps to GET /jobs.",
    "readonly-owner",
    {
      customer_id: z.string().optional(),
      employee_id: z.string().optional(),
      work_status: z
        .string()
        .optional()
        .describe("e.g. needs_scheduling, scheduled, in_progress, completed, cancelled"),
      scheduled_start_min: z.string().optional().describe("ISO 8601 timestamp"),
      scheduled_start_max: z.string().optional().describe("ISO 8601 timestamp"),
      scheduled_end_min: z.string().optional().describe("ISO 8601 timestamp"),
      scheduled_end_max: z.string().optional().describe("ISO 8601 timestamp"),
      page: z.number().int().min(1).optional(),
      page_size: z.number().int().min(1).max(100).optional(),
      sort_by: z.string().optional(),
      sort_direction: z.enum(["asc", "desc"]).optional(),
    },
    async (args) => client.get("/jobs", args),
  );

  registerJsonTool(
    server,
    "get_job",
    "Get full details for a single job, including line items and schedule. Maps to GET /jobs/{id}.",
    "readonly-owner",
    { job_id: z.string() },
    async ({ job_id }) => client.get(`/jobs/${job_id}`),
  );

  registerJsonTool(
    server,
    "create_job",
    "Create a new job for a customer. Maps to POST /jobs.",
    "office-ops",
    {
      customer_id: z.string(),
      address_id: z.string().optional(),
      job_type_id: z.string().optional(),
      work_status: z.string().optional().default("needs_scheduling"),
      description: z.string().optional(),
      note_to_customer: z.string().optional(),
      tags: z.array(z.string()).optional(),
      lead_source: z.string().optional(),
      scheduled_start: z.string().optional().describe("ISO 8601 timestamp"),
      scheduled_end: z.string().optional().describe("ISO 8601 timestamp"),
      employee_ids: z.array(z.string()).optional(),
    },
    async (args) => client.post("/jobs", args),
  );

  registerJsonTool(
    server,
    "add_job_attachment_link",
    "Attach a file to a job by URL/base64 payload metadata. Maps to POST /jobs/{id}/attachments.",
    "office-ops",
    {
      job_id: z.string(),
      name: z.string(),
      url: z.string().optional().describe("Publicly reachable URL of the file, if hosted externally"),
      file_data: z.string().optional().describe("Base64-encoded file contents, if uploading inline"),
      content_type: z.string().optional(),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/attachments`, body),
  );

  registerJsonTool(
    server,
    "list_job_line_items",
    "List all line items on a job. Maps to GET /jobs/{id}/line_items.",
    "readonly-owner",
    { job_id: z.string() },
    async ({ job_id }) => client.get(`/jobs/${job_id}/line_items`),
  );

  registerJsonTool(
    server,
    "add_job_line_item",
    "Add a single line item to a job. Maps to POST /jobs/{id}/line_items.",
    "office-ops",
    {
      job_id: z.string(),
      name: z.string(),
      description: z.string().optional(),
      quantity: z.number(),
      unit_price: z.number(),
      unit: z.string().optional(),
      sku: z.string().optional(),
      taxable: z.boolean().optional(),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/line_items`, body),
  );

  registerJsonTool(
    server,
    "bulk_update_job_line_items",
    "Replace/update multiple line items on a job in one call. Maps to PUT /jobs/{id}/line_items.",
    "office-ops",
    {
      job_id: z.string(),
      line_items: z
        .array(z.record(z.string(), z.unknown()))
        .describe("Array of line item objects, each including its id to update"),
    },
    async ({ job_id, line_items }) =>
      client.put(`/jobs/${job_id}/line_items`, { line_items }),
  );

  registerJsonTool(
    server,
    "update_job_line_item",
    "Update a single existing line item on a job. Maps to PUT /jobs/{id}/line_items/{line_item_id}.",
    "office-ops",
    {
      job_id: z.string(),
      line_item_id: z.string(),
      name: z.string().optional(),
      description: z.string().optional(),
      quantity: z.number().optional(),
      unit_price: z.number().optional(),
      unit: z.string().optional(),
      sku: z.string().optional(),
      taxable: z.boolean().optional(),
    },
    async ({ job_id, line_item_id, ...body }) =>
      client.put(`/jobs/${job_id}/line_items/${line_item_id}`, body),
  );

  registerJsonTool(
    server,
    "delete_job_line_item",
    "Delete a single line item from a job. Maps to DELETE /jobs/{id}/line_items/{line_item_id}.",
    "admin",
    { job_id: z.string(), line_item_id: z.string() },
    async ({ job_id, line_item_id }) =>
      client.delete(`/jobs/${job_id}/line_items/${line_item_id}`),
  );

  registerJsonTool(
    server,
    "update_job_schedule",
    "Set or move a job's scheduled start/end and assigned employees. Maps to PUT /jobs/{id}/schedule.",
    "office-ops",
    {
      job_id: z.string(),
      scheduled_start: z.string().describe("ISO 8601 timestamp"),
      scheduled_end: z.string().describe("ISO 8601 timestamp"),
      employee_ids: z.array(z.string()).optional(),
      notify: z.boolean().optional().describe("Notify the customer of the schedule"),
    },
    async ({ job_id, ...body }) => client.put(`/jobs/${job_id}/schedule`, body),
  );

  registerJsonTool(
    server,
    "delete_job_schedule",
    "Remove the schedule from a job, returning it to needs_scheduling. Maps to DELETE /jobs/{id}/schedule.",
    "admin",
    { job_id: z.string() },
    async ({ job_id }) => client.delete(`/jobs/${job_id}/schedule`),
  );

  registerJsonTool(
    server,
    "dispatch_job_to_employees",
    "Dispatch a scheduled job to one or more employees. Maps to PUT /jobs/{id}/dispatch.",
    "office-ops",
    { job_id: z.string(), employee_ids: z.array(z.string()) },
    async ({ job_id, employee_ids }) => client.put(`/jobs/${job_id}/dispatch`, { employee_ids }),
  );

  registerJsonTool(
    server,
    "list_job_input_materials",
    "List materials consumed on a job. Maps to GET /jobs/{id}/input_materials.",
    "readonly-owner",
    { job_id: z.string() },
    async ({ job_id }) => client.get(`/jobs/${job_id}/input_materials`),
  );

  registerJsonTool(
    server,
    "bulk_update_job_input_materials",
    "Update the materials consumed on a job in one call. Maps to PUT /jobs/{id}/input_materials.",
    "office-ops",
    {
      job_id: z.string(),
      input_materials: z.array(z.record(z.string(), z.unknown())),
    },
    async ({ job_id, input_materials }) =>
      client.put(`/jobs/${job_id}/input_materials`, { input_materials }),
  );

  registerJsonTool(
    server,
    "add_job_tag",
    "Apply an existing tag to a job. Maps to POST /jobs/{id}/tags.",
    "office-ops",
    { job_id: z.string(), tag: z.string() },
    async ({ job_id, tag }) => client.post(`/jobs/${job_id}/tags`, { tag }),
  );

  registerJsonTool(
    server,
    "remove_job_tag",
    "Remove a tag from a job. Maps to DELETE /jobs/{id}/tags/{tag}.",
    "admin",
    { job_id: z.string(), tag: z.string() },
    async ({ job_id, tag }) => client.delete(`/jobs/${job_id}/tags/${encodeURIComponent(tag)}`),
  );

  registerJsonTool(
    server,
    "add_job_note",
    "Add an internal or customer-visible note to a job. Maps to POST /jobs/{id}/notes.",
    "office-ops",
    {
      job_id: z.string(),
      note: z.string(),
      note_type: z.enum(["internal", "customer_visible"]).optional().default("internal"),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/notes`, body),
  );

  registerJsonTool(
    server,
    "delete_job_note",
    "Delete a note from a job. Maps to DELETE /jobs/{id}/notes/{note_id}.",
    "admin",
    { job_id: z.string(), note_id: z.string() },
    async ({ job_id, note_id }) => client.delete(`/jobs/${job_id}/notes/${note_id}`),
  );

  registerJsonTool(
    server,
    "create_job_link",
    "Attach an external URL/resource link to a job. Maps to POST /jobs/{id}/links.",
    "office-ops",
    {
      job_id: z.string(),
      url: z.string(),
      name: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/links`, body),
  );

  registerJsonTool(
    server,
    "lock_job",
    "Lock a single job to prevent further edits (e.g. after invoicing). Maps to POST /jobs/{id}/lock.",
    "admin",
    { job_id: z.string() },
    async ({ job_id }) => client.post(`/jobs/${job_id}/lock`),
  );

  registerJsonTool(
    server,
    "lock_jobs",
    "Lock multiple jobs in a single call. Maps to POST /jobs/lock.",
    "admin",
    { job_ids: z.array(z.string()) },
    async ({ job_ids }) => client.post("/jobs/lock", { job_ids }),
  );
}
