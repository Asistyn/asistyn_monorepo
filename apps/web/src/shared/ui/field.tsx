import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
const box = "w-full min-h-12 rounded-field border border-input bg-card px-4 py-3 text-base aria-invalid:border-destructive";
function Shell({ id, label, hint, error, children }: { id: string; label: string; hint?: string | undefined; error?: string | undefined; children: ReactNode }) {
  return <div className="grid gap-1.5"><label htmlFor={id} className="text-sm font-bold">{label}</label>{hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}{children}{error && <p id={`${id}-error`} className="text-sm text-destructive">{error}</p>}</div>;
}
type Extra = { label: string; hint?: string; error?: string | undefined };
export function Input({ label, hint, error, className, ...props }: ComponentProps<"input"> & Extra) {
  const id = useId();
  return <Shell {...{ id, label, hint, error }}><input id={id} aria-invalid={!!error} aria-describedby={cn(hint && `${id}-hint`, error && `${id}-error`) || undefined} className={cn(box, className)} {...props} /></Shell>;
}
export function Textarea({ label, hint, error, className, ...props }: ComponentProps<"textarea"> & Extra) {
  const id = useId();
  return <Shell {...{ id, label, hint, error }}><textarea id={id} rows={3} aria-invalid={!!error} aria-describedby={cn(hint && `${id}-hint`, error && `${id}-error`) || undefined} className={cn(box, className)} {...props} /></Shell>;
}
export function Choices<T extends string>({ label, hint, error, options, value, onChange, multiple }: Extra & { options: readonly { id: T; label: string }[]; value: T[]; onChange(next: T[]): void; multiple?: boolean }) {
  const name = useId();
  return <fieldset className="grid gap-2" aria-describedby={error ? `${name}-error` : undefined}><legend className="mb-1 text-sm font-bold">{label}</legend>{hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    <div className="flex flex-wrap gap-2">{options.map(o => <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-4 text-sm has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
      <input className="sr-only" type={multiple ? "checkbox" : "radio"} name={name} checked={value.includes(o.id)} onChange={e => onChange(multiple ? (e.target.checked ? [...value, o.id] : value.filter(v => v !== o.id)) : [o.id])} />{o.label}</label>)}</div>
    {error && <p id={`${name}-error`} className="text-sm text-destructive">{error}</p>}</fieldset>;
}
export const Notice = ({ tone = "error", children }: { tone?: "error" | "attention" | "done"; children: ReactNode }) =>
  <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-field px-4 py-3 text-sm", tone === "error" ? "border border-destructive text-destructive" : tone === "attention" ? "bg-attention-soft text-attention" : "bg-duty-soft text-duty")}>{children}</div>;
