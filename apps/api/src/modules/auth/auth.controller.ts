import { Body, Controller, Get, HttpCode, Inject, Ip, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { loginSchema, signupSchema } from "@asistyn/contracts";
import { CONFIG, type Config } from "../../platform/config/config.js";
import { COOKIE, Me, Public, cookieFrom, parse, type Account } from "../../platform/http/request.js";
import { AuthService, SESSION_DAYS } from "./auth.service.js";

@Controller("api")
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService, @Inject(CONFIG) private readonly config: Config) {}
  private cookie(res: Response, token: string) {
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: this.config.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400_000 });
    return { ok: true };
  }
  @Public() @Get("health") health() { return { ok: true }; }
  @Public() @Post("auth/signup") async signup(@Body() body: unknown, @Ip() ip: string, @Res({ passthrough: true }) res: Response) { return this.cookie(res, await this.auth.signup(parse(signupSchema, body), ip)); }
  @Public() @HttpCode(200) @Post("auth/login") async login(@Body() body: unknown, @Ip() ip: string, @Res({ passthrough: true }) res: Response) { return this.cookie(res, await this.auth.login(parse(loginSchema, body), ip)); }
  @Public() @HttpCode(200) @Post("auth/logout") async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) { await this.auth.logout(cookieFrom(req)); res.clearCookie(COOKIE, { path: "/" }); return { ok: true }; }
  @Get("me") me(@Me() me: Account) { return { name: me.name, email: me.email, workspace: me.workspaceName, role: me.role }; }
}
