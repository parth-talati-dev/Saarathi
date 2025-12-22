import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { userProgress } from '../lib/schema';
import { isNotNull } from 'drizzle-orm';

async function main() {
    console.log('Clearing metadata from user_progress...');
    const { db } = await import('../lib/db');

    await db.update(userProgress).set({ metadata: null }).where(isNotNull(userProgress.metadata));

    console.log('Metadata cleared.');
}

main().then(() => process.exit(0)).catch(console.error);
