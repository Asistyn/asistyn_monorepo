import type { ToolAction } from "../policy/policy.js";
import type { ModelTier } from "../models/models.js";

export type AgentKind = "lead" | "advisor" | "worker";
export interface AgentDefinition {
  id: string; name: string; department: string; kind: AgentKind; job: string;
  tier: ModelTier; tools: readonly ToolAction[];
  /** What the agent proposes when it finishes a draft. */
  output: ToolAction;
  /** Extra rules added to its instructions. */
  rules?: string;
}

const agent = (id: string, name: string, department: string, kind: AgentKind, job: string, tier: ModelTier, output: ToolAction, rules?: string): AgentDefinition =>
  ({ id, name, department, kind, job, tier, output, tools: [...new Set<ToolAction>(["memory.search", "content.draft", output])], ...(rules ? { rules } : {}) });

export const AGENTS: readonly AgentDefinition[] = [
  agent("chief-of-staff", "Chief of Staff", "Leadership", "lead", "Gives you one daily summary and passes work to the right agent.", "standard", "content.draft"),
  agent("growth-strategist", "Growth Strategist", "Leadership", "advisor", "Builds a 90-day plan with one main channel and weekly actions.", "standard", "content.draft"),
  agent("finance-advisor", "Finance Advisor", "Leadership", "advisor", "Explains budgets and cash in plain words.", "standard", "content.draft", "Give planning information only, not professional financial or tax advice."),
  agent("operations-advisor", "Operations Advisor", "Leadership", "advisor", "Finds slow steps in daily work and suggests fixes.", "standard", "content.draft"),
  agent("technology-advisor", "Technology Advisor", "Leadership", "advisor", "Helps you choose and connect the right tools.", "standard", "content.draft"),
  agent("content-creator", "Content Creator", "Marketing", "worker", "Drafts posts, articles and emails in your voice.", "standard", "social.publish"),
  agent("ads-manager", "Ads Manager", "Marketing", "worker", "Explains ad results, finds waste and drafts campaign changes.", "standard", "ads.change"),
  agent("search-visibility", "Search Visibility", "Marketing", "worker", "Helps people find you on Google and in AI answers.", "standard", "content.draft"),
  agent("video-voice", "Video and Voice Producer", "Marketing", "worker", "Writes scripts and prepares short videos and voice-overs.", "standard", "content.draft", "Never plan a cloned voice without the speaker's written consent."),
  agent("outreach", "Outreach Assistant", "Sales", "worker", "Researches prospects and drafts personal first messages.", "standard", "email.send"),
  agent("lead-inbox", "Lead and Inbox Assistant", "Sales", "worker", "Sorts enquiries, drafts replies and remembers follow-ups.", "light", "email.send"),
  agent("review-responder", "Review Responder", "Customers", "worker", "Drafts a reply to every customer review.", "light", "review.reply"),
  agent("donor-relations", "Donor Relations", "Fundraising", "worker", "Drafts thank-yous, appeals and messages to lapsed donors.", "standard", "email.send", "Use only donor and impact figures that are given to you."),
  agent("grant-assistant", "Grant Assistant", "Fundraising", "worker", "Checks grant fit, drafts applications and tracks deadlines.", "strong", "content.draft", "Never name a grant unless its funder, deadline and source link are given to you."),
  agent("investor-fundraising", "Investor Fundraising", "Fundraising", "worker", "Reviews your deck and prepares updates and a data room checklist.", "strong", "content.draft", "Never promise funding or returns."),
  agent("legal-assistant", "Legal Assistant", "Legal", "worker", "Explains contracts in plain words and lists questions for your lawyer.", "strong", "content.draft", "You are not a lawyer. Give information, not legal advice. Send lawsuits, employment disputes, immigration and criminal matters straight to a lawyer."),
  agent("finance-assistant", "Finance Assistant", "Finance", "worker", "Drafts invoice reminders and warns you about cash gaps.", "light", "email.send"),
  agent("admin-assistant", "Admin Assistant", "Operations", "worker", "Turns notes into tasks and prepares your documents.", "light", "content.draft"),
  agent("performance-reporter", "Performance Reporter", "Operations", "worker", "Reports what changed each week and why.", "standard", "content.draft"),
  agent("stock", "Stock and Purchasing", "Operations", "worker", "Warns about low stock and drafts supplier orders.", "light", "supplier.order"),
  agent("shifts", "Shift Planner", "Operations", "worker", "Drafts the weekly staff schedule.", "light", "content.draft"),
  agent("bookings", "Bookings Assistant", "Operations", "worker", "Drafts booking replies and reminders.", "light", "email.send"),
  agent("projects", "Project Coordinator", "Operations", "worker", "Tracks jobs and drafts client updates.", "light", "email.send"),
];
export const agentById = (id: string) => AGENTS.find(a => a.id === id);
