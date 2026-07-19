import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HousecallProClient } from "../client.js";
import { registerJsonTool } from "../toolkit.js";

export function registerAppointmentTools(server: McpServer, client: HousecallProClient): void {
  registerJsonTool(
    server,
    "list_job_appointments",
    "List appointments for a job, or across the account with filters. Maps to GET /jobs/{job_id}/appointments.",
    "readonly-owner",
    { job_id: z.string() },
    async ({ job_id }) => client.get(`/jobs/${job_id}/appointments`),
  );

  registerJsonTool(
    server,
    "get_appointment",
    "Get details for a single appointment. Maps to GET /jobs/{job_id}/appointments/{appointment_id}.",
    "readonly-owner",
    { job_id: z.string(), appointment_id: z.string() },
    async ({ job_id, appointment_id }) =>
      client.get(`/jobs/${job_id}/appointments/${appointment_id}`),
  );

  registerJsonTool(
    server,
    "create_appointment",
    "Create a new appointment on a job. Maps to POST /jobs/{job_id}/appointments.",
    "office-ops",
    {
      job_id: z.string(),
      start_time: z.string().describe("ISO 8601 timestamp"),
      end_time: z.string().describe("ISO 8601 timestamp"),
      employee_ids: z.array(z.string()).optional(),
      arrival_window_minutes: z.number().int().optional(),
    },
    async ({ job_id, ...body }) => client.post(`/jobs/${job_id}/appointments`, body),
  );

  registerJsonTool(
    server,
    "reschedule_appointment",
    "Move an appointment to a new time window. Maps to PUT /jobs/{job_id}/appointments/{appointment_id}.",
    "office-ops",
    {
      job_id: z.string(),
      appointment_id: z.string(),
      start_time: z.string().describe("ISO 8601 timestamp"),
      end_time: z.string().describe("ISO 8601 timestamp"),
      notify_customer: z.boolean().optional(),
    },
    async ({ job_id, appointment_id, ...body }) =>
      client.put(`/jobs/${job_id}/appointments/${appointment_id}`, body),
  );

  registerJsonTool(
    server,
    "delete_appointment",
    "Cancel/remove an appointment from a job. Maps to DELETE /jobs/{job_id}/appointments/{appointment_id}.",
    "admin",
    { job_id: z.string(), appointment_id: z.string() },
    async ({ job_id, appointment_id }) =>
      client.delete(`/jobs/${job_id}/appointments/${appointment_id}`),
  );

  const statusValues = ["confirm", "unconfirm"] as const;
  registerJsonTool(
    server,
    "set_appointment_confirmation",
    "Confirm or unconfirm an appointment with the customer. Maps to PUT /jobs/{job_id}/appointments/{appointment_id}/{action}.",
    "office-ops",
    {
      job_id: z.string(),
      appointment_id: z.string(),
      action: z.enum(statusValues),
    },
    async ({ job_id, appointment_id, action }) =>
      client.put(`/jobs/${job_id}/appointments/${appointment_id}/${action}`),
  );
}
