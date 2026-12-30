import { BadRequestException, SetMetadata, createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { z } from "zod";
import type { Role } from "@asistyn/contracts";

export interface Account { userId: string; name: string; email: string; workspaceId: string; workspaceName: string; role: Role }
export const COOKIE = "asistyn_session";
export const cookieFrom = (req: Request) => req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);

export const Public = () => SetMetadata("public", true);
export const Roles = (...roles: Role[]) => SetMetadata("roles", roles);
export const Me = createParamDecorator((_: unknown, ctx: ExecutionContext): Account => ctx.switchToHttp().getRequest().account);

export function parse<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestException({ message: "Check the highlighted fields.", fields: Object.fromEntries(result.error.issues.map(i => [i.path.join(".") || "form", i.message])) });
  return result.data;
}
