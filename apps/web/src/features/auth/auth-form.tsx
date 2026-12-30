"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BRAND } from "@asistyn/core";
import { ApiError, api, messageOf } from "@/shared/lib/api";
import { Button } from "@/shared/ui/button";
import { Input, Notice } from "@/shared/ui/field";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const router = useRouter(), signup = mode === "signup";
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [fields, setFields] = useState<Record<string, string>>({});
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setFields({});
    try { await api(`auth/${mode}`, "POST", Object.fromEntries(new FormData(e.currentTarget))); router.replace(signup ? "/interview" : "/home"); }
    catch (x) { setError(messageOf(x)); if (x instanceof ApiError) setFields(x.fields); setBusy(false); }
  }
  return <main className="grid min-h-dvh lg:grid-cols-2">
    <section className="flex flex-col justify-between gap-10 on-ground px-6 py-8 lg:p-14">
      <p className="text-xl font-extrabold tracking-tight">{BRAND.name}</p>
      <p className="max-w-lg text-3xl leading-tight font-extrabold tracking-[-0.04em] text-white lg:text-[3.5rem] lg:leading-[1.02]">{BRAND.line}</p>
      <p className="max-w-prose text-sm text-muted-foreground lg:text-base">Answer a few questions. Get a team that fits how you work. Start with the agents you need today.</p>
    </section>
    <section className="grid place-items-center px-6 py-10"><form onSubmit={submit} noValidate className="grid w-full max-w-sm gap-5">
      <h1 className="text-2xl">{signup ? "Create your workspace" : "Sign in"}</h1>
      {error && <Notice>{error}</Notice>}
      {signup && <><Input label="Your name" name="name" autoComplete="name" error={fields.name} /><Input label="Business name" name="workspace" autoComplete="organization" hint="Working alone? Use your own name." error={fields.workspace} /></>}
      <Input label="Email" name="email" type="email" autoComplete="email" error={fields.email} />
      <Input label="Password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} {...(signup ? { hint: "At least 10 characters." } : {})} error={fields.password} />
      <Button type="submit" disabled={busy}>{signup ? "Create workspace" : "Sign in"}</Button>
      <p className="text-sm text-muted-foreground">{signup ? "Already have a workspace? " : "New here? "}<Link className="font-semibold text-foreground underline underline-offset-4" href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create a workspace"}</Link></p>
    </form></section>
  </main>;
}
