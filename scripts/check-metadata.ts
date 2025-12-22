import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { tasks, userProgress } from '../lib/schema';
import { eq, isNotNull } from 'drizzle-orm';

async function main() {
    console.log('Checking User Progress Metadata...');
    const { db } = await import('../lib/db');

    const progress = await db.select().from(userProgress).where(isNotNull(userProgress.metadata));

    if (progress.length === 0) {
        console.log('No metadata found in user_progress table.');
    } else {
        console.log(`Found ${progress.length} rows with metadata:`);
        progress.forEach(p => {
            console.log(`TaskID: ${p.taskId} | Status: ${p.status} | Metadata: ${p.metadata}`);
        });
    }
}

main().then(() => process.exit(0)).catch(console.error);
