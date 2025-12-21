import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { tasks, roadmapNodes, userProgress, taskFields } from '../lib/schema';
import { eq, inArray, or, like } from 'drizzle-orm';

async function main() {
    console.log('Cleaning ALL LinkedIn Nodes...');
    const { db } = await import('../lib/db');

    // 1. Find ALL LinkedIn Nodes (both old and new titles)
    const nodes = await db.select().from(roadmapNodes).where(or(
        eq(roadmapNodes.title, 'LinkedIn'),
        like(roadmapNodes.title, 'LinkedIn%')
    ));

    for (const node of nodes) {
        console.log(`Processing node: ${node.title} (ID: ${node.id})`);

        // Find Tasks
        const nodeTasks = await db.select().from(tasks).where(eq(tasks.nodeId, node.id));
        const taskIds = nodeTasks.map(t => t.id);

        if (taskIds.length > 0) {
            console.log(`Deleting progress for ${taskIds.length} tasks...`);
            await db.delete(userProgress).where(inArray(userProgress.taskId, taskIds));
            await db.delete(taskFields).where(inArray(taskFields.taskId, taskIds));

            console.log('Deleting tasks...');
            await db.delete(tasks).where(inArray(tasks.id, taskIds));
        }

        console.log('Deleting node...');
        await db.delete(roadmapNodes).where(eq(roadmapNodes.id, node.id));
    }

    console.log('Cleanup complete.');
}

main()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
