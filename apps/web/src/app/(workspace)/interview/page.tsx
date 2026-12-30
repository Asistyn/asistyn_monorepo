"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PAINS, SENSITIVE, SIZES, STAGES, WORK_PATTERNS, interviewSchema, type InterviewAnswers } from "@asistyn/core";
import { Shell, Title, type Ctx } from "@/shared/layout/shell";
import { Button } from "@/shared/ui/button";
import { Choices, Notice, Textarea } from "@/shared/ui/field";
import { ApiError, api, messageOf, type Overview } from "@/shared/lib/api";

type Draft = Partial<InterviewAnswers>;
const STEPS: { title: string; keys: (keyof InterviewAnswers)[] }[] = [
  { title: "The business", keys: ["does", "customers", "nonprofit", "stage", "size"] },
  { title: "How work runs", keys: ["patterns", "tools", "sensitive"] },
  { title: "What needs to change", keys: ["pains", "goal", "never"] },
];
export default function Page() { return <Shell>{ctx => <Interview ctx={ctx} />}</Shell>; }

function Interview({ ctx }: { ctx: Ctx }) {
  const router = useRouter(), canEdit = ["owner", "admin"].includes(ctx.me.role);
  const [a, setA] = useState<Draft>(ctx.data.profile?.answers ?? { patterns: [], pains: [], sensitive: [], tools: "", never: "", nonprofit: false });
  const [step, setStep] = useState(0), [review, setReview] = useState(!!ctx.data.profile), [summary, setSummary] = useState(ctx.data.profile?.summary ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({}), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const put = (next: Draft) => setA(old => ({ ...old, ...next })), current = STEPS[step]!;
  const goTo = (n: number) => { setStep(n); window.scrollTo(0, 0); };

  async function next(e: FormEvent) {
    e.preventDefault(); setError("");
    const result = interviewSchema.safeParse(a), found: Record<string, string> = {};
    if (!result.success) for (const i of result.error.issues) found[String(i.path[0])] ??= i.code === "invalid_value" || i.message.startsWith("Invalid input") ? "Choose or enter an answer." : i.message;
    const here = Object.fromEntries(Object.entries(found).filter(([k]) => current.keys.includes(k as keyof InterviewAnswers)));
    setErrors(here);
    if (Object.keys(here).length) return setError("Some answers are missing. They are marked below.");
    if (step < STEPS.length - 1) return goTo(step + 1);
    setBusy(true);
    try { const o = await api<Overview>("workspace/interview", "PUT", a); ctx.set(o); setSummary(o.profile!.summary); setReview(true); window.scrollTo(0, 0); }
    catch (x) { setError(messageOf(x)); if (x instanceof ApiError) setErrors(x.fields); } finally { setBusy(false); }
  }
  async function confirm(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { ctx.set(await api<Overview>("workspace/summary", "PUT", { summary })); router.push("/team"); } catch (x) { setError(messageOf(x)); setBusy(false); }
  }

  if (review) return <form onSubmit={confirm}>
    <Title sub="Every agent reads this before it works. Correct anything that is wrong.">Is this your business?</Title>
    <div className="grid gap-5">{error && <Notice>{error}</Notice>}
      <Textarea label="Business summary" rows={14} value={summary} readOnly={!canEdit} onChange={e => setSummary(e.target.value)} />
      {ctx.data.profile?.notices.map(n => <Notice key={n} tone="attention">{n}</Notice>)}
      {canEdit && <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Confirm summary</Button><Button variant="outline" onClick={() => { setReview(false); goTo(0); }}>Change my answers</Button></div>}
    </div></form>;
  if (!canEdit) return <><Title>Your business summary is not ready</Title><p>An owner or admin needs to finish the interview.</p></>;

  return <form onSubmit={next} noValidate>
    <Title sub={`Part ${step + 1} of ${STEPS.length}. Short answers are fine.`}>{current.title}</Title>
    <div className="grid gap-8">{error && <Notice>{error}</Notice>}
      {step === 0 && <>
        <Textarea label="What does the business do?" value={a.does ?? ""} onChange={e => put({ does: e.target.value })} error={errors.does} />
        <Textarea label="Who are your customers?" hint="For a nonprofit, tell us who you help and who gives." value={a.customers ?? ""} onChange={e => put({ customers: e.target.value })} error={errors.customers} />
        <Choices label="Is it a nonprofit?" options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }]} value={[a.nonprofit ? "yes" : "no"]} onChange={v => put({ nonprofit: v[0] === "yes" })} />
        <Choices label="How far along are you?" options={STAGES} value={a.stage ? [a.stage] : []} onChange={v => put({ stage: v[0]! })} error={errors.stage} />
        <Choices label="How many people work there?" options={SIZES} value={a.size ? [a.size] : []} onChange={v => put({ size: v[0]! })} error={errors.size} />
      </>}
      {step === 1 && <>
        <Choices multiple label="How does work happen?" hint="Choose all that fit." options={WORK_PATTERNS} value={a.patterns ?? []} onChange={patterns => put({ patterns })} error={errors.patterns} />
        <Textarea label="Which tools do you open most days?" hint="Optional. For example: QuickBooks, Square, Gmail." value={a.tools ?? ""} onChange={e => put({ tools: e.target.value })} error={errors.tools} />
        <Choices multiple label="Do you hold any of this?" hint="We keep agents away from it. Leave empty if none." options={SENSITIVE} value={a.sensitive ?? []} onChange={sensitive => put({ sensitive })} />
      </>}
      {step === 2 && <>
        <Choices multiple label="What takes your time or worries you?" hint="Choose the most important first. That order decides who starts." options={PAINS} value={a.pains ?? []} onChange={pains => put({ pains })} error={errors.pains} />
        <Textarea label="What would make the next 90 days a success?" value={a.goal ?? ""} onChange={e => put({ goal: e.target.value })} error={errors.goal} />
        <Textarea label="What must an agent never do without asking?" hint="Optional. Sending, posting and spending always need your approval." value={a.never ?? ""} onChange={e => put({ never: e.target.value })} error={errors.never} />
      </>}
      <div className="flex gap-3">{step > 0 && <Button variant="outline" onClick={() => { setErrors({}); setError(""); goTo(step - 1); }}>Back</Button>}<Button type="submit" disabled={busy}>{step < STEPS.length - 1 ? "Continue" : "See my summary"}</Button></div>
    </div></form>;
}
