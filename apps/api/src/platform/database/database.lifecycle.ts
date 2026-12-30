import { Inject, Injectable, type OnApplicationShutdown } from "@nestjs/common";
import { Database } from "@asistyn/db";

/** Closes the database connections when the API stops. */
@Injectable()
export class DatabaseLifecycle implements OnApplicationShutdown {
  constructor(@Inject(Database) private readonly db: Database) {}
  async onApplicationShutdown() { await this.db.close(); }
}
