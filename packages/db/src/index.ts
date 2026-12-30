import pg from "pg";

export type Tx = pg.PoolClient;
/** All queries go through here, so a workspace query cannot run without its workspace being set. */
export class Database {
  private readonly pool: pg.Pool;
  constructor(connectionString: string, max = 10) {
    this.pool = new pg.Pool({ connectionString, max });
    this.pool.on("error", () => console.error("A database connection was lost."));
  }
  /** Refuses to start with a role that could skip customer separation. */
  async assertSafeRole() {
    const { rows: [r] } = await this.pool.query("SELECT rolsuper OR rolbypassrls AS unsafe FROM pg_roles WHERE rolname=current_user");
    if (r?.unsafe !== false) throw new Error("DATABASE_URL must use the limited app_user role.");
  }
  async inWorkspace<T>(workspaceId: string, work: (tx: Tx) => Promise<T>) { return this.run({ workspaceId }, work); }
  async asUser<T>(userId: string, work: (tx: Tx) => Promise<T>) { return this.run({ userId }, work); }
  async open<T>(work: (tx: Tx) => Promise<T>) { return this.run({}, work); }
  private async run<T>(scope: { workspaceId?: string; userId?: string }, work: (tx: Tx) => Promise<T>): Promise<T> {
    const tx = await this.pool.connect();
    let broken: Error | undefined;
    try {
      await tx.query("BEGIN");
      // "true" keeps these for this transaction only, so a reused connection carries nothing over.
      await tx.query("SELECT set_config('app.workspace_id',$1,true), set_config('app.user_id',$2,true)", [scope.workspaceId ?? "", scope.userId ?? ""]);
      const result = await work(tx);
      await tx.query("COMMIT");
      return result;
    } catch (error) {
      await tx.query("ROLLBACK").catch(e => { broken = e; });
      throw error;
    } finally { tx.release(broken); }
  }
  async close() { await this.pool.end(); }
}
export const audit = (tx: Tx, workspaceId: string, actorId: string, action: string, detail: object = {}) =>
  tx.query("INSERT INTO app.audit_events(workspace_id,actor_id,action,detail) VALUES($1,$2,$3,$4)", [workspaceId, actorId, action, detail]);
