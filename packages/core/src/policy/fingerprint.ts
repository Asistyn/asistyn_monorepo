// Node only. Kept apart so the browser never loads it.
import { createHash } from "node:crypto";

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`;
  return JSON.stringify(value) ?? "null";
}
/** Fingerprint of the exact content a person approved. If it changes, the approval no longer counts. */
export const fingerprint = (action: string, payload: unknown) =>
  createHash("sha256").update(stable({ action, payload })).digest("hex");
