"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { BRAND } from "@asistyn/core";
import { ApiError, api, messageOf, type Me, type Overview } from "@/shared/lib/api";
import { HouseIcon, NotePencilIcon, SignOutIcon, TrayIcon, UsersThreeIcon } from "@asistyn/ui";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Notice } from "@/shared/ui/field";

const NAV = [["/home", "Home", HouseIcon], ["/team", "Team", UsersThreeIcon], ["/requests", "Approvals", TrayIcon], ["/interview", "Business", NotePencilIcon]] as const;
export interface Ctx { me: Me; data: Overview; set(next: Overview): void; reload(): Promise<void> }

/** Loads the workspace once, then draws the frame around each page. */
export function Shell({ children }: { children(ctx: Ctx): ReactNode }) {
  const router = useRouter(), path = usePathname();
  const [me, setMe] = useState<Me>(), [data, set] = useState<Overview>(), [error, setError] = useState("");
  const reload = useCallback(async () => {
    setError("");
    try { const [m, d] = await Promise.all([api<Me>("me"), api<Overview>("workspace")]); setMe(m); set(d); }
    catch (e) { if (e instanceof ApiError && e.status === 401) router.replace("/login"); else setError(messageOf(e)); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);
  const signOut = async () => { try { await api("auth/logout", "POST"); router.replace("/login"); } catch (e) { setError(messageOf(e)); } };
  if (!me || !data) return <main className="grid min-h-dvh place-items-center p-6">{error ? <div className="grid gap-3"><Notice>{error}</Notice><Button onClick={() => void reload()}>Try again</Button></div> : <p role="status" className="text-muted-foreground">Opening your workspace…</p>}</main>;
  return <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
    <header className="flex flex-wrap items-center justify-between gap-x-4 on-ground border-b border-border px-4 py-3 md:sticky md:top-0 md:h-dvh md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:border-r md:border-b-0 md:py-6">
      <div className="min-w-0 md:mb-8"><p className="text-xl font-extrabold tracking-tight">{BRAND.name}</p><p className="truncate text-sm text-muted-foreground">{me.workspace}</p></div>
      <Button variant="ghost" className="md:order-last md:mt-auto md:justify-start md:px-3" onClick={signOut}><SignOutIcon aria-hidden size={18} />Sign out</Button>
      <nav aria-label="Main" className="-mx-2 flex w-full gap-1 overflow-x-auto pt-2 md:mx-0 md:flex-col">{NAV.map(([href, label, Icon]) =>
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={cn("flex min-h-11 items-center gap-2 rounded-field px-3 text-sm font-semibold hover:bg-muted", path === href && "bg-muted text-white")}><Icon aria-hidden size={18} className="max-sm:hidden" />{label}{href === "/requests" && data.pending > 0 && <span className="ml-auto rounded-full bg-attention-soft px-2 text-attention">{data.pending}<span className="sr-only"> waiting</span></span>}</Link>)}</nav>
    </header>
    <main className="mx-auto w-full max-w-4xl px-4 py-8 md:px-10 md:py-12">{error && <Notice>{error}</Notice>}{children({ me, data, set, reload })}</main>
  </div>;
}
export const Title = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => <div className="mb-8"><h1 className="text-3xl leading-tight md:text-[2.375rem]">{children}</h1>{sub && <p className="mt-2 max-w-prose text-muted-foreground">{sub}</p>}</div>;
