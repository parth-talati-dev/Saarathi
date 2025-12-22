import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
// import { db } from './db'; // Dynamic import used instead
import { roles, roadmapNodes, tasks, userProgress, taskFields, users } from './schema';
import { eq, and } from 'drizzle-orm';

async function main() {
    console.log('Seeding database (Safe Mode)...');

    // Dynamic import to ensure env vars are loaded first
    const { db } = await import('./db');

    // 1. Ensure Roles Exist
    let sdetRole = (await db.select().from(roles).where(eq(roles.slug, 'sdet')).limit(1))[0];

    if (!sdetRole) {
        console.log("Creating SDET Role...");
        [sdetRole] = await db.insert(roles).values({
            slug: 'sdet',
            name: 'SDET',
            description: 'Software Development Engineer in Test',
        }).returning();
    } else {
        console.log("SDET Role already exists.");
    }

    // Function to safely create a node if it doesn't exist
    const ensureNode = async (roleId: number, title: string, order: number, description?: string, parentId?: number) => {
        // Find by Title and Role.
        const existing = await db.select().from(roadmapNodes).where(and(
            eq(roadmapNodes.roleId, roleId),
            eq(roadmapNodes.title, title)
        )).limit(1);

        if (existing.length > 0) {
            return existing[0];
        }

        console.log(`Creating Node: ${title}`);
        const [newNode] = await db.insert(roadmapNodes).values({
            roleId,
            parentId: parentId || null,
            title,
            description,
            order,
        }).returning();
        return newNode;
    };

    // Helper to add tasks if they don't exist
    const ensureTasks = async (nodeId: number, newTasks: { content: string, type?: string, fields?: { key: string, label: string, placeholder?: string }[] }[]) => {
        const existingTasks = await db.select().from(tasks).where(eq(tasks.nodeId, nodeId));
        const existingContents = new Set(existingTasks.map(t => t.content));

        const toInsert = newTasks.filter(t => !existingContents.has(t.content));

        if (toInsert.length > 0) {
            console.log(`Adding ${toInsert.length} tasks to Node ${nodeId}`);
            for (const t of toInsert) {
                const [newTask] = await db.insert(tasks).values({
                    nodeId,
                    content: t.content,
                    type: (t.type as "checkbox" | "text" | "complex") || 'checkbox'
                }).returning();

                if (t.fields && t.fields.length > 0) {
                    await db.insert(taskFields).values(t.fields.map((f, idx) => ({
                        taskId: newTask.id,
                        key: f.key,
                        label: f.label,
                        placeholder: f.placeholder,
                        order: idx,
                        isRequired: true
                    })));
                }
            }
        }
    };

    // -- Phase 0: Before We Begin
    const phase0Node = await ensureNode(sdetRole.id, 'Before We Begin', 0, 'Foundation: Learning how to learn & setting routines.');
    await ensureTasks(phase0Node.id, [
        { content: 'Learning how to learn: [Read Guide](https://www.reddit.com/r/GetStudying/comments/13vom2e/i_spent_the_past_year_learning_how_to_learn_here/)' },
        { content: 'Reflection: What is your learning style? (Visual/Auditory/Kinesthetic)', type: 'text' },
        {
            content: 'Design your learning block',
            type: 'complex',
            fields: [
                {
                    key: 'plan',
                    label: 'Describe your routine',
                    placeholder: "e.g. For a 75 min block:\n15 min revise + 45 min learn + 15 min quiz"
                }
            ]
        },
        { content: 'Consistency Tracker', type: 'calendar' }
    ]);

    // -- Phase 1: Getting Seen
    const gettingSeen = await ensureNode(sdetRole.id, 'Getting Seen', 1, 'Optimize your profile to get noticed by recruiters.');

    const linkedInNode = await ensureNode(sdetRole.id, 'LinkedIn [Read Guide](https://www.reddit.com/r/linkedin/comments/1kfz26j/how_do_i_make_my_linkedin_look_amazing_seems_like/)', 1, undefined, gettingSeen.id);
    await ensureTasks(linkedInNode.id, [
        { content: 'Update headlines to have highlights' },
        { content: 'Use InMail feature' },
        { content: 'Add 20 new connections everyday' },
    ]);

    const portfolioNode = await ensureNode(sdetRole.id, 'Building Portfolios (Optional)', 2, undefined, gettingSeen.id);
    await ensureTasks(portfolioNode.id, [
        { content: 'Open-Source contribution: [Read Guide](https://www.freecodecamp.org/news/how-to-contribute-to-open-source-projects-beginners-guide/)' },
        { content: 'LinkedIn Posts about your learnings' },
    ]);

    // -- Phase 2: Ready for Tech Rounds
    const techRounds = await ensureNode(sdetRole.id, 'Ready for Tech Rounds', 2, 'Master the technical skills required.');

    const dsaNode = await ensureNode(sdetRole.id, 'Data Structures & Algorithms', 1, undefined, techRounds.id);
    await ensureTasks(dsaNode.id, [
        { content: 'Strings, Lists, LinkedLists, HashMaps, Stack, Queue: [Beginner Course](https://neetcode.io/courses/dsa-for-beginners/0)' },
        { content: 'NeetCode Blind 150: [Practice List](https://neetcode.io/practice/practice/neetcode150)' },
        { content: '12 Interview Patterns (AlgoMonster or Educative): [View Patterns](https://algo.monster/problems/stats)' },
    ]);

    const projectsNode = await ensureNode(sdetRole.id, 'Projects', 2, undefined, techRounds.id);
    await ensureTasks(projectsNode.id, [
        { content: 'Implement 1 project from scratch' },
        { content: 'Implement 1 API Test Suite project' },
        { content: 'Practice architecture designs of resume projects on drawing board' },
    ]);

    // -- Phase 3: Telling your Story
    const tellingStory = await ensureNode(sdetRole.id, 'Telling your Story', 3, 'Prepare your behavioral stories.');

    const storiesNode = await ensureNode(sdetRole.id, 'Behavioral Stories', 1, undefined, tellingStory.id);
    await ensureTasks(storiesNode.id, [
        { content: 'Understand the real question behind the question' },
        { content: 'Tell Me about yourself (prepare 5 variations)' },
        { content: 'Best Bug you have found ' },
        { content: 'How do you find root cause (5 stories)' },
        { content: 'How have you helped customer/boss/organization (5 stories)' },
        { content: 'How have you helped in shifting left in testing? (3)' },
        { content: 'Pipeline experience (3 examples)' },
        { content: 'Prepare list of company-specific questions (Glassdoor) and weave answers' },
    ]);

    // -- Phase 4: Interview Process Steps
    const phoneScreen = await ensureNode(sdetRole.id, 'Phone Screen (Recruiter)', 4);
    await ensureTasks(phoneScreen.id, [
        { content: 'Tell Me about Yourself for recruiter' },
        { content: 'Match keywords from job description' },
        { content: 'Show impact (not too technical)' },
    ]);

    const hiringManager = await ensureNode(sdetRole.id, 'Hiring Manager', 5);
    await ensureTasks(hiringManager.id, [
        { content: 'Answer to highlight: Test Strategy & ROI of Automation' },
        { content: 'Answer to highlight: Conflict resolution, Mentorship & Process Improvement/thinking' },
        { content: 'Answer to highlight: Framework & Test System Designs (Verbally)' },
        { content: 'Ask solid questions (e.g., "What is the biggest bottleneck in the current release cycle?")' },
    ]);

    const technicalCode = await ensureNode(sdetRole.id, 'Technical (Code)', 6);

    const approachNode = await ensureNode(sdetRole.id, 'Approach', 1, undefined, technicalCode.id);
    await ensureTasks(approachNode.id, [
        { content: 'Coding Patterns for Automation: Discuss thought process, practice communication' },
        { content: 'Automate a scenario: Bring up POM/Framework, explain why, use pseudo code' },
        { content: 'Edge-Cases & Error handling (This would be your wow moment)' },
    ]);

    const technicalDiscuss = await ensureNode(sdetRole.id, 'Technical (Discussion)', 7);
    await ensureTasks(technicalDiscuss.id, [
        { content: 'Discuss non-functional requirements / bugs' },
        { content: 'Discuss CI/CD, Logging, Monitoring and designs in past projects' },
        { content: 'Note: Take Home Assignment - Add design diagram in solution and explain whys' },
    ]);

    const behaviour = await ensureNode(sdetRole.id, 'Behavior (Culture)', 8);

    const applyNode = await ensureNode(sdetRole.id, 'Apply', 1, undefined, behaviour.id);
    await ensureTasks(applyNode.id, [
        { content: 'Understand the question behind the question: Present applicable story with required twist' },
        { content: 'Ask Strong questions: Chance to understand manager and senior leadership' },
    ]);

    console.log('Seeding complete.');
}

main()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
