import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import type { Role } from "@asistyn/contracts";
import { CONFIG, type Config } from "../../platform/config/config.js";
import { cookieFrom, type Account } from "../../platform/http/request.js";
import { AuthService } from "./auth.service.js";

/** Runs before every route. Signing in is required unless a route is marked public. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly auth: AuthService, @Inject(Reflector) private readonly reflector: Reflector, @Inject(CONFIG) private readonly config: Config) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request & { account?: Account }>();
    if (!["GET", "HEAD"].includes(req.method) && req.headers.origin !== this.config.WEB_ORIGIN) throw new ForbiddenException("This request did not come from the app.");
    const meta = <T>(key: string) => this.reflector.getAllAndOverride<T | undefined>(key, [ctx.getHandler(), ctx.getClass()]);
    if (meta<boolean>("public")) return true;
    const account = await this.auth.accountFor(cookieFrom(req));
    if (!account) throw new UnauthorizedException("Sign in to continue.");
    const roles = meta<Role[]>("roles");
    if (roles && !roles.includes(account.role)) throw new ForbiddenException("Your role cannot do this. Ask an owner or admin.");
    req.account = account;
    return true;
  }
}
