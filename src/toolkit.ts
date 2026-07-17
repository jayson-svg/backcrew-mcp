import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z, type ZodRawShape } from "zod";
import { HousecallProApiError } from "./client.js";

type ToolHandler<Args> = (args: Args) => Promise<unknown>;

/**
 * Registers a tool that calls the Housecall Pro API and serializes the
 * result (or a structured error) as the tool's text output. Centralizing
 * this keeps every domain module free of repetitive try/catch boilerplate.
 */
export function registerJsonTool<Shape extends ZodRawShape>(
  server: McpServer,
  name: string,
  description: string,
  inputShape: Shape,
  handler: ToolHandler<z.infer<z.ZodObject<Shape>>>,
): void {
  // Cast at the SDK boundary: registerTool's generic inference gets
  // confused when InputArgs flows through a generic wrapper like this one.
  // The handler itself stays fully typed via ToolHandler<Args> above.
  const callback = async (args: z.infer<z.ZodObject<Shape>>) => {
    try {
      const result = await handler(args);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: formatError(error) }],
        isError: true,
      };
    }
  };

  server.registerTool(
    name,
    { description, inputSchema: inputShape },
    callback as Parameters<typeof server.registerTool>[2],
  );
}

function formatError(error: unknown): string {
  if (error instanceof HousecallProApiError) {
    return JSON.stringify(
      { error: error.message, status: error.status, body: error.body },
      null,
      2,
    );
  }
  if (error instanceof Error) {
    return JSON.stringify({ error: error.message }, null, 2);
  }
  return JSON.stringify({ error: String(error) }, null, 2);
}
