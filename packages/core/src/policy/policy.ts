/** How much harm an action could do. */
export type Risk = "read" | "draft" | "external" | "money";
/** How much an agent may do in one workspace. */
export type AgentLevel = "read" | "draft" | "act_after_approval";
export type Verdict = "allow" | "ask" | "block";

/** The tool registry. An action that is not listed here is always blocked. */
export const TOOL_ACTIONS = {
  "memory.search": "read",
  "metrics.read": "read",
  "content.draft": "draft",
  "social.publish": "external",
  "email.send": "external",
  "review.reply": "external",
  "supplier.order": "money",
  "ads.change": "money",
} as const satisfies Record<string, Risk>;
export type ToolAction = keyof typeof TOOL_ACTIONS;

export function riskOf(action: string): Risk | undefined {
  return Object.hasOwn(TOOL_ACTIONS, action) ? TOOL_ACTIONS[action as ToolAction] : undefined;
}

/** Decides whether an action runs, waits for a person, or is refused. */
export function checkPolicy(input: { action: string; level: AgentLevel; allowedTools: readonly string[] }): Verdict {
  const risk = riskOf(input.action);
  if (!risk || !input.allowedTools.includes(input.action)) return "block";
  if (risk === "read") return "allow";
  if (input.level === "read") return "block";
  if (risk === "draft") return "allow";
  // Anything that reaches the outside world or spends money needs a person.
  return "ask";
}
