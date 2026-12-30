import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";
export const buttonVariants = cva("inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition-colors disabled:pointer-events-none disabled:opacity-50", {
  variants: { variant: {
    default: "bg-primary text-primary-foreground hover:bg-primary-hover", outline: "border border-input bg-card hover:bg-muted",
    ghost: "hover:bg-muted", destructive: "border border-destructive bg-card text-destructive hover:bg-muted",
  } }, defaultVariants: { variant: "default" },
});
export const Button = ({ className, variant, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) => <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
