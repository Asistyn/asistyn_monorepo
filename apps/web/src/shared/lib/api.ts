export type { Me, Overview, RequestRow, TeamRow } from "@asistyn/contracts";

export class ApiError extends Error { constructor(message: string, readonly status: number, readonly fields: Record<string, string> = {}) { super(message); } }
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try { res = await fetch(`/api/${path}`, { method, ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }) }); }
  catch { throw new ApiError("Could not reach the server. Check your connection and try again.", 0); }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status >= 500 && !data?.message ? "The server had a problem. Try again." : (data?.message ?? "Something went wrong. Try again."), res.status, data?.fields);
  return data as T;
}
export const messageOf = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");
