"use client";
import { useCallback, useEffect, useState } from "react";
import { agentById } from "@asistyn/core";
import { Shell, Title, type Ctx } from "@/shared/layout/shell";
import { Button } from "@/shared/ui/button";
import { Notice, Textarea } from "@/shared/ui/field";
import { api, messageOf, type RequestRow } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";

const ACTION: Record<string, string> = { "social.publish": "wants to post this", "email.send": "wants to send this", "review.reply": "wants to reply with this", "supplier.order": "wants to place this order", "ads.change": "wants to change your ads", "content.draft": "wrote this for you" };
const STATUS = { pending: "Needs you", draft: "Draft", approved: "Approved", rejected: "Rejected" };
export default function Page() { return <Shell>{ctx => <Requests ctx={ctx} />}</Shell>; }
function Requests({ ctx }: { ctx: Ctx }) {
  const [rows, setRows] = useState<RequestRow[]>(), [error, setError] = useState("");
  const load = useCallback(() => api<RequestRow[]>("requests").then(r => { setRows(r); setError(""); }).catch(e => setError(messageOf(e))), []);
  useEffect(() => { void load(); }, [load]);
  return <><Title sub="Nothing is sent, posted or bought without your approval.">Approvals</Title>
    {error && <div className="mb-6 grid justify-items-start gap-3"><Notice>{error}</Notice><Button variant="outline" onClick={() => void load()}>Try again</Button></div>}
    {!rows ? !error && <p role="status">Loading requests…</p> : !rows.length ? <p>No drafts yet. Give an agent a task from Home, and its work appears here.</p> :
      <ul className="grid gap-6">{rows.map(r => <Item key={r.id} row={r} canDecide={["owner", "admin", "manager"].includes(ctx.me.role)} saved={n => { setRows(rows.map(x => (x.id === n.id ? n : x))); void ctx.reload(); }} />)}</ul>}
  </>;
}
function Item({ row, canDecide, saved }: { row: RequestRow; canDecide: boolean; saved(r: RequestRow): void }) {
  const [text, setText] = useState(row.payload.text), [busy, setBusy] = useState(false), [error, setError] = useState(""), [copied, setCopied] = useState(false);
  const pending = row.status === "pending", name = agentById(row.agentId)?.name ?? "An agent";
  async function decide(decision: "approve" | "reject") { setBusy(true); setError(""); try { saved(await api<RequestRow>(`requests/${row.id}/decision`, "POST", { decision, ...(decision === "approve" ? { text } : {}) })); } catch (e) { setError(messageOf(e)); } finally { setBusy(false); } }
  async function copy() { try { await navigator.clipboard.writeText(row.payload.text); setCopied(true); } catch { setError("Could not copy. Select the text and copy it yourself."); } }
  return <li className={cn("rounded-card border bg-card p-6", pending ? "border-attention" : "border-border")}>
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><h2 className="text-lg">{name} {ACTION[row.action] ?? "made this"}</h2><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", pending ? "bg-attention-soft text-attention" : row.status === "approved" ? "bg-duty-soft text-duty" : "bg-muted text-muted-foreground")}>{STATUS[row.status]}</span></div>
    <p className="mb-4 text-sm text-muted-foreground">Task: {row.title}</p>{error && <div className="mb-4"><Notice>{error}</Notice></div>}
    {pending && canDecide ? <div className="grid gap-4"><Textarea label="Draft" hint="You can edit it. We record exactly what you approve." rows={8} value={text} onChange={e => setText(e.target.value)} /><div className="flex flex-wrap gap-3"><Button disabled={busy || !text.trim()} onClick={() => decide("approve")}>Approve</Button><Button variant="destructive" disabled={busy} onClick={() => decide("reject")}>Reject</Button></div></div>
      : <><p className="max-w-prose whitespace-pre-wrap">{row.payload.text}</p>{["approved", "draft"].includes(row.status) && <div className="mt-4 flex flex-wrap items-center gap-3"><Button variant="outline" onClick={copy}>{copied ? "Copied" : "Copy text"}</Button>{row.status === "approved" && <p className="text-sm text-muted-foreground">Not sent yet. Copy it into your own tool until connections are ready.</p>}</div>}</>}
  </li>;
}
