import { db } from './db';
import { roles, roadmapNodes, tasks, users, userProgress, taskFields } from './schema';

async function main() {
    console.log('Seeding database...');

    // Clear existing data
    await db.delete(userProgress);
    await db.delete(taskFields);
    await db.delete(tasks);
    await db.delete(roadmapNodes);
    await db.delete(roles);
    // await db.delete(users); // Optional: Keep users? No, let's keep it safe.

    // 1. Create Roles
    const [sdetRole] = await db.insert(roles).values({
        slug: 'sdet',
        name: 'SDET',
        description: 'Software Development Engineer in Test',
    }).returning();

    const [mlRole] = await db.insert(roles).values({
        slug: 'ml-engineer',
        name: 'ML Engineer',
        description: 'Machine Learning Engineer',
    }).returning();

    console.log('Roles created.');

    // 2. Create SDET Roadmap Nodes & Tasks

    // -- Phase 1: Getting Seen
    const [gettingSeen] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Getting Seen',
        description: 'Optimize your profile to get noticed by recruiters.',
        order: 1,
    }).returning();

    // Tasks for Getting Seen
    const [linkedInNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: gettingSeen.id,
        title: 'LinkedIn',
        order: 1,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: linkedInNode.id, content: 'Update headlines to have highlights' },
        { nodeId: linkedInNode.id, content: 'Use InMail feature' },
        { nodeId: linkedInNode.id, content: 'Add 20 new connections everyday' },
    ]);

    const [portfolioNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: gettingSeen.id,
        title: 'Building Portfolios (Optional)',
        order: 2,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: portfolioNode.id, content: 'Open-Source contribution' },
        { nodeId: portfolioNode.id, content: 'LinkedIn Posts about your learnings' },
    ]);

    // -- Phase 2: Ready for Tech Rounds
    const [techRounds] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Ready for Tech Rounds',
        description: 'Master the technical skills required.',
        order: 2,
    }).returning();

    const [dsaNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: techRounds.id,
        title: 'Data Structures & Algorithms',
        order: 1,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: dsaNode.id, content: 'Strings, Lists, LinkedLists, HashMaps, Stack, Queue' },
        { nodeId: dsaNode.id, content: 'NeetCode Blind 150' },
        { nodeId: dsaNode.id, content: '12 Interview Patterns (AlgoMonster or Educative)' },
    ]);

    const [projectsNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: techRounds.id,
        title: 'Projects',
        order: 2,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: projectsNode.id, content: '1 Project from scratch using Playwright (language of choice)' },
        { nodeId: projectsNode.id, content: '1 Project of API Test suite (PyTest, Python)' },
        { nodeId: projectsNode.id, content: 'Practice architecture designs of resume projects on drawing board' },
    ]);

    // -- Phase 3: Telling your Story
    const [tellingStory] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Telling your Story',
        description: 'Prepare your behavioral stories.',
        order: 3,
    }).returning();

    const [storiesNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: tellingStory.id,
        title: 'Behavioral Stories',
        order: 1,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: storiesNode.id, content: 'Understand the real question behind the question' },
        { nodeId: storiesNode.id, content: 'Tell Me about yourself (prepare 5 variations)' },
        { nodeId: storiesNode.id, content: 'Best Bug you have found ' },
        { nodeId: storiesNode.id, content: 'How do you find root cause (5 stories)' },
        { nodeId: storiesNode.id, content: 'How have you helped customer/boss/organization (5 stories)' },
        { nodeId: storiesNode.id, content: 'How have you helped in shifting left in testing? (3)' },
        { nodeId: storiesNode.id, content: 'Pipeline experience (3 examples)' },
        { nodeId: storiesNode.id, content: 'Prepare list of company-specific questions (Glassdoor) and weave answers' },
    ]);

    // -- Phase 4: Interview Process Steps
    const [phoneScreen] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Phone Screen (Recruiter)',
        order: 4,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: phoneScreen.id, content: 'Tell Me about Yourself for recruiter' },
        { nodeId: phoneScreen.id, content: 'Match keywords from job description' },
        { nodeId: phoneScreen.id, content: 'Show impact (not too technical)' },
    ]);

    const [hiringManager] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Hiring Manager',
        order: 5,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: hiringManager.id, content: 'Answer to highlight: Test Strategy & ROI of Automation' },
        { nodeId: hiringManager.id, content: 'Answer to highlight: Conflict resolution, Mentorship & Process Improvement/thinking' },
        { nodeId: hiringManager.id, content: 'Answer to highlight: Framework & Test System Designs (Verbally)' },
        { nodeId: hiringManager.id, content: 'Ask solid questions (e.g., "What is the biggest bottleneck in the current release cycle?")' },
    ]);

    const [technicalCode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Technical (Code)',
        order: 6,
    }).returning();

    const [approachNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: technicalCode.id,
        title: 'Approach',
        order: 1,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: approachNode.id, content: 'Coding Patterns for Automation: Discuss thought process, practice communication' },
        { nodeId: approachNode.id, content: 'Automate a scenario: Bring up POM/Framework, explain why, use pseudo code' },
        { nodeId: approachNode.id, content: 'Edge-Cases & Error handling (This would be your wow moment)' },
    ]);

    const [technicalDiscuss] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Technical (Discussion)',
        order: 7,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: technicalDiscuss.id, content: 'Discuss non-functional requirements / bugs' },
        { nodeId: technicalDiscuss.id, content: 'Discuss CI/CD, Logging, Monitoring and designs in past projects' },
        { nodeId: technicalDiscuss.id, content: 'Note: Take Home Assignment - Add design diagram in solution and explain whys' },
    ]);

    const [behaviour] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        title: 'Behavior (Culture)',
        order: 8,
    }).returning();

    const [applyNode] = await db.insert(roadmapNodes).values({
        roleId: sdetRole.id,
        parentId: behaviour.id,
        title: 'Apply',
        order: 1,
    }).returning();

    await db.insert(tasks).values([
        { nodeId: applyNode.id, content: 'Understand the question behind the question: Present applicable story with required twist' },
        { nodeId: applyNode.id, content: 'Ask Strong questions: Chance to understand manager and senior leadership' },
    ]);


    console.log('Seeding complete.');
}

main()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
