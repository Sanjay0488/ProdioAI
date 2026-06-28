import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ORIGIN: z.string().url().default('http://localhost:4200'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  JWT_SECRET: z.string().min(16),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  MQTT_URL: z.string().url(),
  INFLUX_URL: z.string().url(),
  INFLUX_TOKEN: z.string().min(1),
  INFLUX_ORG: z.string().min(1),
  INFLUX_BUCKET: z.string().min(1),
  AI_SERVICE_URL: z.string().url()
});

export type ProdioEnv = z.infer<typeof envSchema>;

export function validateEnv(source: NodeJS.ProcessEnv): ProdioEnv {
  return envSchema.parse(source);
}
