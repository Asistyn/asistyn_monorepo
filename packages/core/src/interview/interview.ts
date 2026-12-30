import { z } from "zod";

export interface Choice { id: string; label: string }
export const WORK_PATTERNS = [
  { id: "sells", label: "We sell products" },
  { id: "makes", label: "We make or grow things" },
  { id: "bookings", label: "Customers book appointments or stays" },
  { id: "projects", label: "We work on projects or jobs" },
  { id: "shifts", label: "Staff work in shifts or visit customers" },
  { id: "members", label: "We look after members, donors or properties" },
  { id: "alone", label: "I work alone" },
] as const satisfies readonly Choice[];
export const SIZES = [
  { id: "solo", label: "Just me" }, { id: "small", label: "2 to 10" }, { id: "medium", label: "11 to 50" },
  { id: "large", label: "51 to 200" }, { id: "enterprise", label: "More than 200" },
] as const satisfies readonly Choice[];
export const STAGES = [
  { id: "idea", label: "Not selling yet" }, { id: "new", label: "Under two years old" }, { id: "established", label: "Established" },
] as const satisfies readonly Choice[];
export const PAINS = [
  { id: "customers", label: "Finding new customers" }, { id: "followup", label: "Replying and following up" },
  { id: "content", label: "Making content" }, { id: "ads", label: "Getting results from ads" },
  { id: "search", label: "Being found online" }, { id: "reviews", label: "Handling reviews" },
  { id: "cash", label: "Cash flow and late payments" }, { id: "admin", label: "Too much admin" },
  { id: "reporting", label: "Not knowing what works" }, { id: "stock", label: "Running out of stock" },
  { id: "staffing", label: "Planning staff time" }, { id: "contracts", label: "Understanding contracts" },
  { id: "donors", label: "Finding and keeping donors" }, { id: "grants", label: "Winning grants" },
  { id: "investors", label: "Raising investment" }, { id: "tools", label: "Too many separate tools" },
] as const satisfies readonly Choice[];
export const SENSITIVE = [
  { id: "health", label: "Patient or health records" }, { id: "finance", label: "Regulated financial or insurance work" },
  { id: "children", label: "Children's or student records" }, { id: "legal", label: "Confidential legal files" },
  { id: "housing", label: "Housing or rental decisions" },
] as const satisfies readonly Choice[];

const ids = <T extends readonly Choice[]>(list: T) => list.map(c => c.id) as [T[number]["id"], ...T[number]["id"][]];
const text = (max: number) => z.string().trim().max(max);
export const interviewSchema = z.object({
  does: text(600).min(3, "Tell us what the business does."),
  customers: text(600).min(3, "Tell us who your customers are."),
  patterns: z.array(z.enum(ids(WORK_PATTERNS))).min(1, "Choose at least one."),
  size: z.enum(ids(SIZES)),
  stage: z.enum(ids(STAGES)),
  nonprofit: z.boolean(),
  pains: z.array(z.enum(ids(PAINS))).min(1, "Choose at least one."),
  sensitive: z.array(z.enum(ids(SENSITIVE))),
  tools: text(600),
  goal: text(600).min(3, "Tell us what success looks like."),
  never: text(600),
});
export type InterviewAnswers = z.infer<typeof interviewSchema>;

const label = (list: readonly Choice[], id: string) => list.find(c => c.id === id)?.label ?? id;
/** A plain summary built only from the owner's own answers. */
export function summarize(name: string, a: InterviewAnswers): string {
  const stop = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);
  const lines = [
    `${name}: ${stop(a.does)}`,
    `Customers: ${stop(a.customers)}`,
    `How work runs: ${a.patterns.map(p => label(WORK_PATTERNS, p)).join("; ")}.`,
    `Team size: ${label(SIZES, a.size)}. Stage: ${label(STAGES, a.stage)}.${a.nonprofit ? " Nonprofit." : ""}`,
    `Main problems: ${a.pains.map(p => label(PAINS, p)).join("; ")}.`,
    `Success in 90 days: ${stop(a.goal)}`,
  ];
  if (a.tools) lines.push(`Tools in use: ${stop(a.tools)}`);
  if (a.never) lines.push(`Never without asking: ${stop(a.never)}`);
  if (a.sensitive.length) lines.push(`Sensitive data, kept away from agents: ${a.sensitive.map(s => label(SENSITIVE, s)).join("; ")}.`);
  return lines.join("\n");
}
