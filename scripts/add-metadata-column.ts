import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { sql } from 'drizzle-orm';

async function main() {
    console.log('Manually adding metadata column...');
    const { db } = await import('../lib/db');

    try {
        await db.execute(sql`
            ALTER TABLE "user_progress" 
            ADD COLUMN IF NOT EXISTS "metadata" text;
        `);
        console.log('Successfully added metadata column.');
    } catch (e) {
        console.error('Error adding column:', e);
    }
}

main().then(() => process.exit(0)).catch(console.error);
