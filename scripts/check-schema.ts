import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { sql } from 'drizzle-orm';

async function main() {
    console.log('Checking user_progress table schema...');
    const { db } = await import('../lib/db');

    const result = await db.execute(sql`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'user_progress';
    `);

    console.log(JSON.stringify(result, null, 2));
}

main().then(() => process.exit(0)).catch(console.error);
