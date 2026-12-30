import "reflect-metadata";
import { Module, type DynamicModule } from "@nestjs/common";
import { APP_GUARD, NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { ModelGateway } from "@asistyn/core";
import { buildModels } from "@asistyn/ai";
import { Database } from "@asistyn/db";
import { AccessGuard } from "./modules/auth/access.guard.js";
import { AuthController } from "./modules/auth/auth.controller.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { WorkspaceController } from "./modules/workspaces/workspace.controller.js";
import { WorkspaceService } from "./modules/workspaces/workspace.service.js";
import { CONFIG, type Config } from "./platform/config/config.js";
import { DatabaseLifecycle } from "./platform/database/database.lifecycle.js";
import { MODELS } from "./platform/models/models.js";

@Module({})
export class AppModule {
  static with(config: Config, models: ModelGateway): DynamicModule {
    return {
      module: AppModule, controllers: [AuthController, WorkspaceController],
      providers: [{ provide: Database, useFactory: () => new Database(config.DATABASE_URL) }, DatabaseLifecycle, AuthService, WorkspaceService, { provide: CONFIG, useValue: config }, { provide: MODELS, useValue: models }, { provide: APP_GUARD, useClass: AccessGuard }],
    };
  }
}
export async function createApp(config: Config, models = buildModels(config)) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.with(config, models), { logger: ["error", "warn"] });
  app.disable("x-powered-by");
  // Trust the visitor address only when it comes from our own web server.
  app.set("trust proxy", "loopback, uniquelocal");
  app.use((_req: unknown, res: { setHeader(k: string, v: string): void }, next: () => void) => { res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Content-Type-Options", "nosniff"); next(); });
  await app.get(Database).assertSafeRole();
  app.enableShutdownHooks();
  return app;
}
