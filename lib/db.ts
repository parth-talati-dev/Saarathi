import { drizzle as drizzleVercel, VercelPgDatabase } from 'drizzle-orm/vercel-postgres';
import { drizzle as drizzlePg, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { sql } from '@vercel/postgres';
import * as schema from './schema';
import postgres from 'postgres';

// If we are in development and have a direct connection string, use 'postgres' client
// If we are in production or using Vercel storage, use '@vercel/postgres'

let db: VercelPgDatabase<typeof schema> | PostgresJsDatabase<typeof schema>;

if (process.env.NODE_ENV === 'development') {
    const connectionString = process.env.POSTGRES_URL;
    if (!connectionString) {
        throw new Error('POSTGRES_URL is not defined in .env');
    }
    const client = postgres(connectionString);
    db = drizzlePg(client, { schema });
} else {
    // Production / Vercel
    db = drizzleVercel(sql, { schema });
}

export { db };
