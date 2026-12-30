import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { z } from 'zod';

const SUPPORTED_ENVS = ['dev', 'qa', 'staging'] as const;
export type TestEnvironment = (typeof SUPPORTED_ENVS)[number];

const testEnv = z.enum(SUPPORTED_ENVS).parse(process.env.TEST_ENV ?? 'dev');

const envFile = path.resolve(__dirname, '../../environments', `${testEnv}.env`);
if (fs.existsSync(envFile)) {
  // Values already present in process.env (e.g. CI secrets) take precedence.
  dotenv.config({ path: envFile, override: false, quiet: true });
}

const envSchema = z.object({
  BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  CI: z
    .string()
    .optional()
    .transform((value) => value === 'true' || value === '1'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(
    `Invalid environment configuration for TEST_ENV="${testEnv}" (${envFile}):\n${issues}`,
  );
}

/** Validated, immutable runtime configuration. Import this instead of reading process.env. */
export const env = Object.freeze({ ...parsed.data, TEST_ENV: testEnv });
