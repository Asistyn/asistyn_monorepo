import { describe, expect, it } from "vitest";
import { AGENTS, ModelGateway, ModelsFailedError, NoModelError, checkPolicy, interviewSchema, riskOf, suggestTeam, summarize, type InterviewAnswers, type ModelRoute } from "../src/index.js";
import { fingerprint } from "../src/policy/fingerprint.js";

const base: InterviewAnswers = { does: "Italian restaurant", customers: "Local families", patterns: ["shifts", "bookings", "sells"], size: "medium", stage: "established", nonprofit: false, pains: ["reviews", "stock", "content"], sensitive: [], tools: "Square", goal: "Fill weekday tables", never: "Send money" };
const ids = (a: InterviewAnswers) => suggestTeam(a).suggestions.map(s => s.agentId);

describe("team suggestion", () => {
  it("gives a restaurant and a nonprofit different, sensible teams", () => {
    const restaurant = ids(base);
    const nonprofit = ids({ ...base, does: "Food bank", nonprofit: true, size: "small", patterns: ["members"], pains: ["donors", "grants", "content"] });
    expect(restaurant).toEqual(expect.arrayContaining(["stock", "shifts", "bookings", "review-responder"]));
    expect(restaurant).not.toContain("donor-relations");
    expect(nonprofit).toEqual(expect.arrayContaining(["donor-relations", "grant-assistant"]));
    expect(nonprofit).not.toContain("stock");
  });
  it("puts the owner's own problems among the first to start", () => {
    const start = suggestTeam(base).suggestions.filter(s => s.startNow).map(s => s.agentId);
    expect(start).toEqual(expect.arrayContaining(["chief-of-staff", "review-responder", "stock", "content-creator"]));
  });
  it("keeps small businesses small", () => {
    const solo = suggestTeam({ ...base, size: "solo", patterns: ["alone"], pains: ["customers", "admin", "cash", "content", "ads", "search", "reviews"] });
    expect(solo.suggestions.length).toBeLessThanOrEqual(6);
    expect(solo.suggestions.filter(s => s.startNow)).toHaveLength(3);
  });
  it("works for every pattern, size and problem, with no unknown or repeated agents", () => {
    const known = new Set(AGENTS.map(a => a.id));
    for (const p of interviewSchema.shape.patterns.element.options) for (const size of interviewSchema.shape.size.options) for (const pain of interviewSchema.shape.pains.element.options) {
      const team = ids({ ...base, patterns: [p], size, pains: [pain] });
      expect(team[0]).toBe("chief-of-staff");
      expect(new Set(team).size).toBe(team.length);
      expect(team.every(id => known.has(id))).toBe(true);
    }
  });
  it("keeps the booking agent away from health businesses and shows a warning", () => {
    const plan = suggestTeam({ ...base, size: "enterprise", sensitive: ["health"] });
    expect(plan.suggestions.map(s => s.agentId)).not.toContain("bookings");
    expect(plan.notices[0]).toMatch(/patient records/);
  });
  it("summarizes only what the owner said", () => expect(summarize("Luigi's", base)).toContain("Luigi's: Italian restaurant."));
});

describe("policy gate", () => {
  const act = (action: string, level: "read" | "draft" | "act_after_approval" = "act_after_approval", allowedTools = [action]) => checkPolicy({ action, level, allowedTools });
  it("asks a person before anything leaves the app or spends money", () => { for (const a of ["email.send", "social.publish", "review.reply", "supplier.order", "ads.change"]) expect(act(a)).toBe("ask"); });
  it("blocks unknown actions, tricks with built-in names, and tools the agent does not have", () => {
    expect(act("bank.transfer")).toBe("block"); expect(act("constructor")).toBe("block"); expect(act("__proto__")).toBe("block");
    expect(act("email.send", "act_after_approval", ["content.draft"])).toBe("block");
  });
  it("stops a read-only agent from drafting", () => { expect(act("content.draft", "read")).toBe("block"); expect(act("memory.search", "read")).toBe("allow"); });
  it("uses only registered tools in the agent library", () => { for (const a of AGENTS) for (const t of a.tools) expect(riskOf(t)).toBeDefined(); });
  it("changes the fingerprint when content changes, not when key order does", () => {
    expect(fingerprint("email.send", { a: 1, b: 2 })).toBe(fingerprint("email.send", { b: 2, a: 1 }));
    expect(fingerprint("email.send", { a: 1 })).not.toBe(fingerprint("email.send", { a: 2 }));
    expect(fingerprint("email.send", { a: 1 })).not.toBe(fingerprint("social.publish", { a: 1 }));
  });
});

describe("model gateway", () => {
  const route = (provider: string, call: ModelRoute["call"]): ModelRoute => ({ provider, model: "m", price: { input: 2, output: 10 }, call });
  const ok = async () => ({ text: "hi", inputTokens: 1000, outputTokens: 100 }); const bad = async () => { throw new Error("down"); };
  const make = (r: ModelRoute[]) => new ModelGateway({ light: r, standard: r, strong: r }); const q = { system: "", prompt: "", maxOutputTokens: 10 };
  it("measures cost", async () => expect((await make([route("a", ok)]).generate("light", q)).costMicros).toBe(3000));
  it("uses the backup when the main model fails or says nothing", async () => {
    for (const first of [bad, async () => ({ text: " ", inputTokens: 1, outputTokens: 0 })]) expect(await make([route("a", first), route("b", ok)]).generate("light", q)).toMatchObject({ provider: "b", usedBackup: true });
  });
  it("reports failure and never invents an answer", async () => {
    await expect(make([route("a", bad)]).generate("light", q)).rejects.toBeInstanceOf(ModelsFailedError);
    await expect(make([]).generate("light", q)).rejects.toBeInstanceOf(NoModelError);
  });
});
