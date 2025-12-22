import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { tasks, roadmapNodes } from '../lib/schema';
import { eq, like } from 'drizzle-orm';

async function main() {
    console.log('Debugging Projects Node Tasks...');
    const { db } = await import('../lib/db');

    // 1. Find Node
    const nodes = await db.select().from(roadmapNodes).where(like(roadmapNodes.title, 'Projects%'));

    for (const node of nodes) {
        console.log(`Node: ${node.title} (ID: ${node.id})`);
        const nodeTasks = await db.select().from(tasks).where(eq(tasks.nodeId, node.id));
        nodeTasks.forEach(t => {
            console.log(`Task ID: ${t.id} | Content: "${t.content}"`);
        });
    }
}

main().then(() => process.exit(0)).catch(console.error);
