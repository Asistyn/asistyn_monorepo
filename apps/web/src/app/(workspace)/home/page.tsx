"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { agentById } from "@asistyn/core";
import { Shell, Title, type Ctx } from "@/shared/layout/shell";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Notice, Textarea } from "@/shared/ui/field";
import { api, messageOf } from "@/shared/lib/api";

export default function Page() { return <Shell>{ctx => <Home ctx={ctx} />}</Shell>; }
function Home({ ctx }: { ctx: Ctx }) {
  const { data, me } = ctx, router = useRouter(), active = data.team.filter(t => t.active), first = me.name.split(" ")[0];
  const [agent, setAgent] = useState(active[0]?.agentId ?? ""), [task, setTask] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  if (!data.profile?.confirmedAt || !active.length) {
    const step = !data.profile ? ["/interview", "Start the interview", "It takes a few minutes. Then you will see the team that fits your business."] : !data.profile.confirmedAt ? ["/interview", "Check your summary", "Confirm we understood your business."] : ["/team", "Choose who starts", "Your suggested team is ready."];
    return <><Title sub={step[2]}>Welcome, {first}</Title><Link className={buttonVariants()} href={step[0]!}>{step[1]}</Link></>;
  }
  async function run(e: FormEvent) { e.preventDefault(); setBusy(true); setError(""); try { await api(`agents/${agent}/run`, "POST", { task }); router.push("/requests"); } catch (x) { setError(messageOf(x)); setBusy(false); } }
  return <>
    <Title>{data.pending ? `${data.pending} ${data.pending === 1 ? "thing needs" : "things need"} you` : `Nothing is waiting, ${first}`}</Title>
    {data.pending > 0 && <Link className={buttonVariants()} href="/requests">Review {data.pending === 1 ? "it" : "them"}</Link>}
    {me.role !== "viewer" && <form onSubmit={run} className="mt-10 grid gap-5 border-t border-border pt-8">
      <h2 className="text-2xl">Give someone a task</h2>
      {!data.aiReady && <Notice tone="attention">No AI model is connected yet, so agents cannot draft. Add a key to the server settings.</Notice>}
      {error && <Notice>{error}</Notice>}
      <label className="grid gap-1.5 text-sm font-bold">Agent<select className="min-h-12 rounded-field border border-input bg-card px-4 text-base font-normal" value={agent} onChange={e => setAgent(e.target.value)}>{active.map(t => <option key={t.agentId} value={t.agentId}>{agentById(t.agentId)!.name}</option>)}</select></label>
      <Textarea label="Task" hint={agentById(agent)?.job ?? ""} rows={4} required value={task} onChange={e => setTask(e.target.value)} />
      <div><Button type="submit" disabled={busy || !task.trim()}>{busy ? "Drafting…" : "Ask for a draft"}</Button></div>
    </form>}
    <p className="mt-10 text-sm text-muted-foreground">AI used this month: ${data.spentUsd.toFixed(2)} of ${data.limitUsd.toFixed(2)}.</p>
  </>;
}
