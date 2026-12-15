import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  API_BASE_URL: z.url(),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  API_BASE_URL: process.env.API_BASE_URL,
});
