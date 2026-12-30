"use client";
import Link from "next/link";
import { useState } from "react";
import { agentById, type AgentKind } from "@asistyn/core";
import { Shell, Title, type Ctx } from "@/shared/layout/shell";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Notice } from "@/shared/ui/field";
import { api, messageOf, type Overview, type TeamRow } from "@/shared/lib/api";
import { CheckIcon, MoonIcon } from "@asistyn/ui";
import { cn } from "@/shared/lib/utils";

export default function Page() { return <Shell>{ctx => <Team ctx={ctx} />}</Shell>; }
function Team({ ctx }: { ctx: Ctx }) {
  const { team, profile } = ctx.data, canEdit = ["owner", "admin"].includes(ctx.me.role), first = !team.some(t => t.active);
  const saved = team.filter(t => t.active).map(t => t.agentId);
  const [on, setOn] = useState<string[]>(first ? team.filter(t => t.startNow).map(t => t.agentId) : saved);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState(false);
  if (!profile?.confirmedAt) return <><Title sub="We suggest a team from your answers.">Meet your team after the interview</Title><Link className={buttonVariants()} href="/interview">{profile ? "Confirm your summary" : "Start the interview"}</Link></>;
  const changed = [...on].sort().join() !== [...saved].sort().join();
  const toggle = (id: string) => { setDone(false); setOn(on.includes(id) ? on.filter(x => x !== id) : [...on, id]); };
  async function save() { setBusy(true); setError(""); try { ctx.set(await api<Overview>("workspace/team", "PUT", { active: on })); setDone(true); } catch (e) { setError(messageOf(e)); } finally { setBusy(false); } }

  const of = (kind: AgentKind) => team.filter(t => agentById(t.agentId)?.kind === kind);
  const departments = [...new Set(of("worker").map(t => agentById(t.agentId)!.department))];
  const seat = (t: TeamRow) => <Seat key={t.agentId} row={t} on={on.includes(t.agentId)} disabled={!canEdit} toggle={() => toggle(t.agentId)} />;
  return <>
    <Title sub={`${team.length} agents fit your business. ${first ? "We picked a few to start. The rest wait until you need them." : "Switch agents on or off at any time."}`}>Your AI team</Title>
    <div className="flex flex-col items-center">
      <div className="w-full max-w-sm">{of("lead").map(seat)}</div><Line />
      {of("advisor").length > 0 && <><section aria-label="Advisors" className="flex w-full flex-wrap justify-center gap-3 *:w-full sm:*:w-[calc(50%-0.375rem)]">{of("advisor").map(seat)}</section><Line /></>}
      <div className="grid w-full items-start gap-x-6 gap-y-8 border-t border-input pt-6 sm:grid-cols-2">{departments.map(d => <section key={d}><h2 className="mb-3 text-lg">{d}</h2><div className="grid gap-3">{of("worker").filter(t => agentById(t.agentId)!.department === d).map(seat)}</div></section>)}</div>
    </div>
    {canEdit && <div className="sticky bottom-0 mt-10 flex flex-wrap items-center gap-4 border-t border-border bg-background py-4">
      <Button onClick={save} disabled={busy || !changed}>{first ? `Start with ${on.length} agent${on.length === 1 ? "" : "s"}` : "Save team"}</Button>
      {error ? <Notice>{error}</Notice> : done && !changed ? <p role="status" className="text-sm font-semibold text-duty">Team saved. <Link className="underline underline-offset-4" href="/home">Give someone a task</Link></p> : <p className="text-sm text-muted-foreground">Fewer agents means fewer things to check.</p>}
    </div>}
  </>;
}
const Line = () => <span aria-hidden className="block h-6 w-px bg-input" />;
function Seat({ row, on, disabled, toggle }: { row: TeamRow; on: boolean; disabled: boolean; toggle(): void }) {
  const a = agentById(row.agentId)!;
  return <label className={cn("flex cursor-pointer gap-3 rounded-card border p-5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring", on ? "border-duty bg-card" : "border-border hover:border-input")}>
    <input type="checkbox" className="sr-only" checked={on} disabled={disabled} onChange={toggle} aria-label={`${a.name}, ${on ? "on duty" : "waiting"}`} />
    <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center justify-between gap-2"><span className="text-lg leading-tight font-extrabold tracking-tight">{a.name}</span>
      <span aria-hidden className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold", on ? "bg-duty-soft text-duty" : "bg-muted text-muted-foreground")}>{on ? <CheckIcon size={12} weight="bold" /> : <MoonIcon size={12} weight="bold" />}{on ? "On duty" : "Waiting"}</span></span>
      <span className="mt-1 block text-sm">{a.job}</span><span className="mt-2 block text-sm text-muted-foreground">Why: {row.reason}</span></span>
  </label>;
}
