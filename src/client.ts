const API_BASE_URL = "https://api.housecallpro.com";

export class HousecallProApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly body: unknown,
  ) {
    super(`Housecall Pro API error ${status} ${statusText}: ${JSON.stringify(body)}`);
    this.name = "HousecallProApiError";
  }
}

export type QueryParams = Record<string, string | number | boolean | string[] | undefined>;

function buildQueryString(params?: QueryParams): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, item);
    } else {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export class HousecallProClient {
  private readonly apiKey: string;
  private readonly companyId?: string;

  constructor(apiKey: string, companyId?: string) {
    // Deliberately not validated here: the server should start and expose its
    // tool list without credentials so it can be inspected/demoed. The key is
    // only required once a tool actually calls out to the Housecall Pro API.
    this.apiKey = apiKey;
    this.companyId = companyId;
  }

  private headers(): Record<string, string> {
    if (!this.apiKey) {
      throw new Error(
        "Missing Housecall Pro API key. Set HOUSECALL_PRO_API_KEY in your environment (see .env.example) to call the live API.",
      );
    }
    const headers: Record<string, string> = {
      Authorization: `Token ${this.apiKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    if (this.companyId) {
      headers["X-Company-Id"] = this.companyId;
    }
    return headers;
  }

  async request<T = unknown>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    options: { query?: QueryParams; body?: unknown } = {},
  ): Promise<T> {
    const url = `${API_BASE_URL}${path}${buildQueryString(options.query)}`;
    const response = await fetch(url, {
      method,
      headers: this.headers(),
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const text = await response.text();
    const data = text ? safeJsonParse(text) : undefined;

    if (!response.ok) {
      throw new HousecallProApiError(response.status, response.statusText, data ?? text);
    }

    return data as T;
  }

  get<T = unknown>(path: string, query?: QueryParams) {
    return this.request<T>("GET", path, { query });
  }

  post<T = unknown>(path: string, body?: unknown, query?: QueryParams) {
    return this.request<T>("POST", path, { body, query });
  }

  put<T = unknown>(path: string, body?: unknown, query?: QueryParams) {
    return this.request<T>("PUT", path, { body, query });
  }

  delete<T = unknown>(path: string, query?: QueryParams) {
    return this.request<T>("DELETE", path, { query });
  }
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}
