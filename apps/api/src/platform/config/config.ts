import { z } from "zod";
const optional = z.string().default("");
const schema = z.object({
  DATABASE_URL: z.string().min(1), WEB_ORIGIN: z.url().transform(v => new URL(v).origin), API_PORT: z.coerce.number().int().default(4000),
  NODE_ENV: z.string().default("development"), MONTHLY_AI_LIMIT_USD: z.coerce.number().positive().default(25),
  ANTHROPIC_API_KEY: optional, MODEL_LIGHT: optional, MODEL_STANDARD: optional, MODEL_STRONG: optional,
  BACKUP_BASE_URL: optional, BACKUP_API_KEY: optional, BACKUP_MODEL_LIGHT: optional, BACKUP_MODEL_STANDARD: optional, BACKUP_MODEL_STRONG: optional,
});
export type Config = z.infer<typeof schema>;
export const CONFIG = Symbol("config");
export const readConfig = (env: NodeJS.ProcessEnv = process.env): Config => schema.parse(env);
