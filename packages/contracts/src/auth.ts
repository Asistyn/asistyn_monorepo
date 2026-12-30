import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const signupSchema = z.object({
  name: text(100).min(1, "Enter your name."), workspace: text(120).min(1, "Enter your business name."),
  email: z.email("Enter a valid email address.").max(200).transform(v => v.toLowerCase()),
  password: z.string().min(10, "Use at least 10 characters.").max(200),
});
export const loginSchema = z.object({ email: z.string().max(200).transform(v => v.trim().toLowerCase()), password: z.string().min(1).max(200) });

export type Role = "owner" | "admin" | "manager" | "member" | "viewer";
export interface Me { name: string; email: string; workspace: string; role: Role }
