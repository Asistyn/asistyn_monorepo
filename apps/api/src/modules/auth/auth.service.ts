import { ConflictException, HttpException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import type { z } from "zod";
import type { loginSchema, signupSchema } from "@asistyn/contracts";
import { Database, audit } from "@asistyn/db";
import type { Account } from "../../platform/http/request.js";

export const SESSION_DAYS = 14;
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const derive = (password: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => scrypt(password.normalize("NFKC"), salt, 32, COST, (e, key) => (e ? reject(e) : resolve(key))));
export async function hashPassword(password: string) { const salt = randomBytes(16); return `scrypt$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`; }
async function verifyPassword(password: string, stored: string) {
  const [, salt, key] = stored.split("$");
  return timingSafeEqual(await derive(password, Buffer.from(salt!, "base64")), Buffer.from(key!, "base64"));
}
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

@Injectable()
export class AuthService {
  // One server only. Move this to Redis before running several.
  private readonly attempts = new Map<string, { count: number; until: number }>();
  private readonly decoy = hashPassword(randomUUID());
  constructor(@Inject(Database) private readonly db: Database) {}

  private limit(key: string, max: number) {
    const now = Date.now();
    if (this.attempts.size > 10_000) for (const [k, v] of this.attempts) if (v.until < now) this.attempts.delete(k);
    const entry = this.attempts.get(key);
    const next = entry && entry.until > now ? { ...entry, count: entry.count + 1 } : { count: 1, until: now + 15 * 60_000 };
    this.attempts.set(key, next);
    if (next.count > max) throw new HttpException("Too many attempts. Wait 15 minutes and try again.", 429);
  }

  async signup(input: z.output<typeof signupSchema>, ip: string) {
    this.limit(`signup:${ip}`, 20);
    const userId = randomUUID(), workspaceId = randomUUID(), passwordHash = await hashPassword(input.password);
    try {
      await this.db.inWorkspace(workspaceId, async tx => {
        await tx.query("INSERT INTO app.users(id,name,email,password_hash) VALUES($1,$2,$3,$4)", [userId, input.name, input.email, passwordHash]);
        await tx.query("INSERT INTO app.workspaces(id,name) VALUES($1,$2)", [workspaceId, input.workspace]);
        await tx.query("INSERT INTO app.memberships(workspace_id,user_id,role) VALUES($1,$2,'owner')", [workspaceId, userId]);
        await audit(tx, workspaceId, userId, "workspace.created");
      });
    } catch (error) {
      if ((error as { code?: string }).code === "23505") throw new ConflictException("That email already has an account. Sign in instead.");
      throw error;
    }
    return this.startSession(userId);
  }

  async login(input: z.output<typeof loginSchema>, ip: string) {
    this.limit(`login:${ip}`, 50); this.limit(`login:${ip}:${input.email}`, 10);
    const user = await this.db.open(async tx => (await tx.query("SELECT id,password_hash FROM app.users WHERE email=$1", [input.email])).rows[0]);
    // Do the same work for an unknown email, so timing does not reveal who has an account.
    const valid = await verifyPassword(input.password, user?.password_hash ?? (await this.decoy));
    if (!user || !valid) throw new UnauthorizedException("Email or password is not correct.");
    this.attempts.delete(`login:${ip}:${input.email}`);
    return this.startSession(user.id);
  }

  private async startSession(userId: string) {
    const token = randomBytes(32).toString("base64url");
    await this.db.open(async tx => {
      await tx.query("DELETE FROM app.sessions WHERE expires_at < now()");
      await tx.query("INSERT INTO app.sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+make_interval(days=>$3))", [hashToken(token), userId, SESSION_DAYS]);
    });
    return token;
  }
  async logout(token?: string) { if (token) await this.db.open(tx => tx.query("DELETE FROM app.sessions WHERE token_hash=$1", [hashToken(token)])); }

  async accountFor(token?: string): Promise<Account | undefined> {
    if (!token) return;
    const user = await this.db.open(async tx => (await tx.query("SELECT u.id,u.name,u.email FROM app.sessions s JOIN app.users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()", [hashToken(token)])).rows[0]);
    if (!user) return;
    const member = await this.db.asUser(user.id, async tx => (await tx.query("SELECT workspace_id,role FROM app.memberships ORDER BY workspace_id LIMIT 1")).rows[0]);
    if (!member) return;
    const workspace = await this.db.inWorkspace(member.workspace_id, async tx => (await tx.query("SELECT name FROM app.workspaces")).rows[0]);
    return { userId: user.id, name: user.name, email: user.email, workspaceId: member.workspace_id, workspaceName: workspace.name, role: member.role };
  }
}
