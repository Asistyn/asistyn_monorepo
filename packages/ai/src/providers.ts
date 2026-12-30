import { ModelGateway, type ModelReply, type ModelRequest, type ModelRoute, type ModelTier } from "@asistyn/core";

export interface ModelSettings {
  ANTHROPIC_API_KEY: string; MODEL_LIGHT: string; MODEL_STANDARD: string; MODEL_STRONG: string;
  BACKUP_BASE_URL: string; BACKUP_API_KEY: string; BACKUP_MODEL_LIGHT: string; BACKUP_MODEL_STANDARD: string; BACKUP_MODEL_STRONG: string;
}
// US dollars per million tokens, found 23 December 2026. Confirm on the provider's page before relying on them.
const PRICE: Record<ModelTier, { input: number; output: number }> = { light: { input: 0.1, output: 0.5 }, standard: { input: 2, output: 10 }, strong: { input: 4, output: 20 } };

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(90_000), redirect: "error" });
  // Never pass on the provider's own message: it can repeat the customer's text.
  if (!response.ok) throw new Error(`status ${response.status}`);
  return (await response.json()) as any;
}
const anthropic = (key: string, model: string) => async (r: ModelRequest): Promise<ModelReply> => {
  const d = await post("https://api.anthropic.com/v1/messages", { "x-api-key": key, "anthropic-version": "2023-06-01" }, { model, max_tokens: r.maxOutputTokens, system: r.system, messages: [{ role: "user", content: r.prompt }] });
  if (d.stop_reason === "max_tokens") throw new Error("answer was cut off");
  return { text: (d.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join(""), inputTokens: d.usage?.input_tokens ?? 0, outputTokens: d.usage?.output_tokens ?? 0 };
};
const openAiStyle = (base: string, key: string, model: string) => async (r: ModelRequest): Promise<ModelReply> => {
  const d = await post(`${base.replace(/\/$/, "")}/chat/completions`, { authorization: `Bearer ${key}` }, { model, max_completion_tokens: r.maxOutputTokens, messages: [{ role: "system", content: r.system }, { role: "user", content: r.prompt }] });
  if (d.choices?.[0]?.finish_reason === "length") throw new Error("answer was cut off");
  return { text: d.choices?.[0]?.message?.content ?? "", inputTokens: d.usage?.prompt_tokens ?? 0, outputTokens: d.usage?.completion_tokens ?? 0 };
};
export function buildModels(c: ModelSettings) {
  const routes = (tier: ModelTier): ModelRoute[] => {
    const T = tier.toUpperCase() as "LIGHT" | "STANDARD" | "STRONG", main = c[`MODEL_${T}`], backup = c[`BACKUP_MODEL_${T}`], list: ModelRoute[] = [];
    if (c.ANTHROPIC_API_KEY && main) list.push({ provider: "anthropic", model: main, price: PRICE[tier], call: anthropic(c.ANTHROPIC_API_KEY, main) });
    if (c.BACKUP_BASE_URL && c.BACKUP_API_KEY && backup) list.push({ provider: "backup", model: backup, price: PRICE[tier], call: openAiStyle(c.BACKUP_BASE_URL, c.BACKUP_API_KEY, backup) });
    return list;
  };
  return new ModelGateway({ light: routes("light"), standard: routes("standard"), strong: routes("strong") });
}
