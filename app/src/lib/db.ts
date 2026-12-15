import { Pool } from 'pg';

import { env } from '@/config/env';

const globalForDb = globalThis as unknown as { pool?: Pool };

export const pool = globalForDb.pool ?? new Pool({ connectionString: env.DATABASE_URL });

if (process.env.NODE_ENV !== 'production') globalForDb.pool = pool;
