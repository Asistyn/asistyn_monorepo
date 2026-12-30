export type ModelTier = "light" | "standard" | "strong";
export interface ModelRequest { system: string; prompt: string; maxOutputTokens: number }
export interface ModelReply { text: string; inputTokens: number; outputTokens: number }
export interface ModelRoute {
  provider: string; model: string;
  /** US dollars per million tokens. */
  price: { input: number; output: number };
  call(request: ModelRequest): Promise<ModelReply>;
}
export interface GatewayResult extends ModelReply { provider: string; model: string; costMicros: number; usedBackup: boolean }

export class NoModelError extends Error { constructor() { super("No AI model is connected."); } }
export class ModelsFailedError extends Error { constructor(readonly causes: string[]) { super("The AI models did not answer."); } }

/** Agents ask for a tier, never a named model. If the main model fails, the backup answers. */
export class ModelGateway {
  constructor(private readonly routes: Record<ModelTier, readonly ModelRoute[]>) {}
  isReady(tier: ModelTier) { return this.routes[tier].length > 0; }
  async generate(tier: ModelTier, request: ModelRequest): Promise<GatewayResult> {
    const routes = this.routes[tier];
    if (!routes.length) throw new NoModelError();
    const causes: string[] = [];
    for (const [i, route] of routes.entries()) {
      try {
        const reply = await route.call(request);
        if (!reply.text.trim()) throw new Error("empty answer");
        const costMicros = Math.ceil(reply.inputTokens * route.price.input + reply.outputTokens * route.price.output);
        return { ...reply, provider: route.provider, model: route.model, costMicros, usedBackup: i > 0 };
      } catch (error) { causes.push(`${route.provider}: ${error instanceof Error ? error.message : "failed"}`); }
    }
    throw new ModelsFailedError(causes);
  }
}
