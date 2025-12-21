
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { roadmapNodes, tasks, userProgress, taskFields } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';

async function main() {
    console.log('Cleaning Phase 0...');
    const { db } = await import('@/lib/db');

    const phase0Title = 'Before We Begin';

    // 1. Find the node
    const node = await db.query.roadmapNodes.findFirst({
        where: eq(roadmapNodes.title, phase0Title),
    });

    if (!node) {
        console.log('Node not found. Nothing to clean.');
        return;
    }

    console.log(`Found node: ${node.title} (ID: ${node.id})`);

    // 2. Delete User Progress for tasks of this node
    const nodeTasks = await db.select().from(tasks).where(eq(tasks.nodeId, node.id));
    const taskIds = nodeTasks.map(t => t.id);

    if (taskIds.length > 0) {
        console.log(`Deleting progress for ${taskIds.length} tasks...`);
        // drizzle doesn't support 'inArray' in delete directly easily in some versions, 
        // but let's iterate to be safe or use proper where inArray
        // actually standard delete supports where inArray(userProgress.taskId, taskIds)
        // Check local imports for inArray
        // For simplicity/safety without re-checking imports:
        for (const tid of taskIds) {
            await db.delete(userProgress).where(eq(userProgress.taskId, tid));
            await db.delete(taskFields).where(eq(taskFields.taskId, tid));
        }

        console.log(`Deleting tasks...`);
        await db.delete(tasks).where(eq(tasks.nodeId, node.id));
    }

    // 3. Delete the Node
    console.log(`Deleting node...`);
    await db.delete(roadmapNodes).where(eq(roadmapNodes.id, node.id));

    console.log('Cleanup complete.');
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
