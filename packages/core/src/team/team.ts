import { AGENTS } from "../agents/agents.js";
import type { InterviewAnswers } from "../interview/interview.js";

export interface Suggestion { agentId: string; reason: string; startNow: boolean }
export interface TeamPlan { suggestions: Suggestion[]; notices: string[] }

type Pain = InterviewAnswers["pains"][number]; type Pattern = InterviewAnswers["patterns"][number];
const BY_PAIN: Record<Pain, [string, string][]> = {
  customers: [["growth-strategist", "You want more customers, so you need one clear plan."], ["outreach", "You want more customers, and this agent starts the conversations."]],
  followup: [["lead-inbox", "Replies and follow-ups take your time."]],
  content: [["content-creator", "Making content is one of your main problems."], ["video-voice", "Short video can reuse the content you already make."]],
  ads: [["ads-manager", "You want better results from ads."]],
  search: [["search-visibility", "You want to be found online."]],
  reviews: [["review-responder", "Reviews need regular replies."]],
  cash: [["finance-assistant", "Late payments and cash gaps are hurting you."], ["finance-advisor", "Cash is a main concern, so a wider view helps."]],
  admin: [["admin-assistant", "Admin takes too much of your week."]],
  reporting: [["performance-reporter", "You want to know what is working."]],
  stock: [["stock", "You run out of stock."]],
  staffing: [["shifts", "Planning staff time is a problem."]],
  contracts: [["legal-assistant", "You want contracts explained before you sign."]],
  donors: [["donor-relations", "You need to find and keep donors."]],
  grants: [["grant-assistant", "You want to win grants."]],
  investors: [["investor-fundraising", "You are raising investment."]],
  tools: [["technology-advisor", "You use too many separate tools."]],
};
const BY_PATTERN: Record<Pattern, [string, string][]> = {
  sells: [["stock", "You sell products, so stock matters every day."]],
  makes: [["stock", "You make things, so materials must not run out."], ["shifts", "Production needs the right people at the right time."]],
  bookings: [["bookings", "Customers book with you."], ["review-responder", "Booked customers often check reviews first."]],
  projects: [["projects", "You run projects, and clients expect updates."]],
  shifts: [["shifts", "Your staff work in shifts or visits."]],
  members: [["bookings", "Members and residents need replies and reminders."]],
  alone: [["admin-assistant", "You do every job yourself."]],
};
const LIMITS: Record<InterviewAnswers["size"], { start: number; total: number }> = {
  solo: { start: 3, total: 6 }, small: { start: 5, total: 10 }, medium: { start: 6, total: 15 },
  large: { start: 8, total: 20 }, enterprise: { start: 10, total: AGENTS.length },
};
const NOTICES: Record<InterviewAnswers["sensitive"][number], string> = {
  health: "Do not add patient records. Agents can help with marketing and general admin only.",
  finance: "Agents will not give financial or insurance advice.",
  children: "Do not add children's or student records.",
  legal: "Do not add confidential client files.",
  housing: "Agents will not make housing decisions, and a person must check every housing ad for fair treatment.",
};

/** Chooses agents from the tested library. The same answers always give the same team. */
export function suggestTeam(a: InterviewAnswers): TeamPlan {
  const scores = new Map<string, { score: number; reason: string }>();
  const add = (id: string, reason: string, score: number) => {
    const found = scores.get(id);
    scores.set(id, found ? { score: found.score + score, reason: found.reason } : { score, reason });
  };
  add("chief-of-staff", "Every team needs one place to start and one daily summary.", 1000);
  a.pains.forEach((pain, i) => BY_PAIN[pain].forEach(([id, reason], n) => add(id, reason, (n ? 40 : 100) - i)));
  for (const pattern of a.patterns) for (const [id, reason] of BY_PATTERN[pattern]) add(id, reason, 50);
  if (a.nonprofit) { add("donor-relations", "Nonprofits depend on donors who come back.", 70); add("grant-assistant", "Grants can support your work.", 60); }
  if (a.stage !== "established") add("growth-strategist", "A new business needs a tested plan first.", 45);
  add("performance-reporter", "Weekly results show whether the team is helping.", 30);
  if (a.size !== "solo") add("content-creator", "Regular content keeps you visible.", 20);
  if (["medium", "large", "enterprise"].includes(a.size)) {
    add("operations-advisor", "With more staff, slow steps cost more.", 25); add("finance-advisor", "A larger team needs a clear budget view.", 25);
    add("technology-advisor", "More people usually means more tools to connect.", 15);
  }
  if (["large", "enterprise"].includes(a.size)) for (const x of AGENTS) if (!["donor-relations", "grant-assistant", "investor-fundraising"].includes(x.id)) add(x.id, `Covers ${x.department.toLowerCase()} as you grow.`, 1);
  // Patient bookings are health information, so that agent stays out until we meet health privacy rules.
  if (a.sensitive.includes("health")) scores.delete("bookings");

  const limit = LIMITS[a.size];
  const order = (id: string) => AGENTS.findIndex(x => x.id === id);
  const suggestions = [...scores].sort(([x, p], [y, q]) => q.score - p.score || order(x) - order(y)).slice(0, limit.total)
    .map(([agentId, { reason }], i) => ({ agentId, reason, startNow: i < limit.start }));
  return { suggestions, notices: a.sensitive.map(s => NOTICES[s]) };
}
