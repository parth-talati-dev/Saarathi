import { db } from '@/lib/db';
import { roadmapNodes, roles, tasks, userProgress, taskFields, applications } from '@/lib/schema';
import { getSession } from '@/lib/session';
import { eq, and } from 'drizzle-orm';
import { redirect, notFound } from 'next/navigation';
import { RoadmapTree } from '@/components/roadmap/roadmap-tree';
import { ApplicationTabs } from '@/components/roadmap/application-tabs';
import { createApplication } from '@/app/actions/progress';

export default async function RoadmapPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ appId?: string }>;
}) {
    const { slug } = await params;
    const { appId } = await searchParams; // Wait for searchParams
    const session = await getSession();

    if (!session) {
        redirect('/login');
    }

    // 1. Get Role
    // 1. Get Role
    const [role] = await db.select().from(roles).where(eq(roles.slug, slug)).limit(1);

    if (!role) {
        notFound();
    }

    // 2. Get All Nodes for Role
    const allNodes = await db.select().from(roadmapNodes).where(eq(roadmapNodes.roleId, role.id)).orderBy(roadmapNodes.order);

    // 3. Get All Tasks for these nodes
    // 3. Get All Tasks for these nodes
    const allTasks = await db.select().from(tasks);

    // 4. Get User Progress & Applications
    // Fetch Applications
    // 4. Get User Progress & Applications
    // Fetch Applications
    let userApps = await db.select().from(applications).where(eq(applications.userId, session.userId as number));

    // Handle Default App Logic
    let currentAppId: number | null = null;

    if (userApps.length === 0) {
        // Auto-create "dream company" if none exist?
        // Check if we should auto-seed
        // For now, let's just insert one and re-fetch to be seamless.
        const [newApp] = await db.insert(applications).values({
            userId: session.userId as number,
            name: 'Primary Target',
            createdAt: new Date()
        }).returning();
        userApps = [newApp];
        currentAppId = newApp.id;
    } else {
        if (appId) {
            const found = userApps.find(a => a.id === parseInt(appId));
            currentAppId = found ? found.id : userApps[0].id;
        } else {
            currentAppId = userApps[0].id;
        }
    }

    // Fetch Progress
    // We fetch ALL progress for this user? Or just relevant ones?
    // Relevant: Global progress (appId is null) AND Current App progress (appId = currentAppId)
    // Actually, simple query: where userId = ...
    // Actually, simple query: where userId = ...
    const progress = await db.select().from(userProgress).where(eq(userProgress.userId, session.userId as number));

    // Filter progress based on context
    const getProgressForTask = (taskId: number, isPhase2: boolean) => {
        if (isPhase2) {
            // Find progress SPECIFIC to this app
            return progress.find(p => p.taskId === taskId && p.applicationId === currentAppId);
        } else {
            // Find progress that is GLOBAL (appId is null)
            // Note: Our seed data migration might need care. existing progress has null appId.
            // Phase 1 tasks should ONLY use null appId.
            return progress.find(p => p.taskId === taskId && p.applicationId === null);
        }
    };

    // 4.5 Get Task Fields for complex tasks
    // 4.5 Get Task Fields for complex tasks
    const allTaskFields = await db.select().from(taskFields).orderBy(taskFields.order);

    // 5. Construct Tree & Calculate Component Progress
    const buildTree = (parentId: number | null, isPhase2Context: boolean): any[] => {
        return allNodes
            .filter((node) => node.parentId === parentId)
            // Optimization: Only process nodes relevant to the context? 
            // Phase 1 tree shouldn't show Phase 2 nodes?
            // Actually, we filter at ROOT level later. So recursing acts on all children.
            // We just need to know if the ROOT of this branch was Phase 1 or 2.
            // But `buildTree` is recursive.
            // Let's rely on the `rootNodes` filtering.
            .map((node) => {
                const nodeTasks = allTasks.filter((t) => t.nodeId === node.id);

                // Determine if this NODE is Phase 2.
                // Inherits context? Yes.
                // Root determination:
                const isNodePhase2 = isPhase2Context || (parentId === null && node.order > 3);

                const children = buildTree(node.id, isNodePhase2);

                const totalTasks = nodeTasks.filter(t => t.type !== 'calendar').length;
                const completedTasks = nodeTasks.filter(t => {
                    if (t.type === 'calendar') return false;
                    const p = getProgressForTask(t.id, isNodePhase2);
                    return p?.status === 'completed';
                }).length;

                const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

                // Calculate Composite Progress
                let calculatedProgress = taskProgress;

                if (totalTasks === 0 && children.length > 0) {
                    const childrenSum = children.reduce((acc, child) => acc + child.calculatedProgress, 0);
                    calculatedProgress = childrenSum / children.length;
                }

                return {
                    ...node,
                    tasks: nodeTasks.map(t => {
                        const userProg = getProgressForTask(t.id, isNodePhase2);
                        const fields = allTaskFields.filter(f => f.taskId === t.id);

                        // Parse answer if complex
                        let parsedAnswer: Record<string, string> = {};
                        if (t.type === 'complex' && userProg?.answer) {
                            try {
                                parsedAnswer = JSON.parse(userProg.answer);
                            } catch (e) {
                                // console.error("Failed to parse", e);
                            }
                        }

                        return {
                            ...t,
                            isCompleted: userProg?.status === 'completed',
                            userAnswer: userProg?.answer,
                            metadata: userProg?.metadata,
                            type: t.type || 'checkbox',
                            // We need to pass ApplicationID to TaskItem so it can save correctly!
                            // This is a missing link in Task type/TaskItem.
                            // We will add `applicationContextId` to the task object we pass to client.
                            applicationContextId: isNodePhase2 ? currentAppId : null,
                            fields: fields.map(f => ({
                                key: f.key,
                                label: f.label,
                                placeholder: f.placeholder,
                                value: parsedAnswer[f.key] || ''
                            }))
                        };
                    }),
                    progress: taskProgress, // Raw task progress
                    calculatedProgress,     // Composite progress including children
                    children,
                };
            });
    };

    const rootNodes = buildTree(null, false);

    // Split into phases logic
    const foundationNodes = rootNodes.filter(n => n.order <= 0); // Phase 0: Before We Begin
    const practiceNodes = rootNodes.filter(n => n.order > 0 && n.order <= 3); // Phase 1: Getting Seen(1), Tech Rounds(2), Story(3)
    const executeNodes = rootNodes.filter(n => n.order > 3);   // Phase 2: Phone(4), Hiring(5), Tech Code(6), Tech Discuss(7), Behavior(8)

    const calculateTotalProgress = (nodes: any[]) => {
        if (nodes.length === 0) return 0;
        // Simple average of top-level nodes? Or weighted by tasks?
        // Let's stick to the current logic: composite progress is what matters.
        const sum = nodes.reduce((acc, node) => acc + node.calculatedProgress, 0);
        return Math.round(sum / nodes.length);
    };

    const foundationProgress = calculateTotalProgress(foundationNodes);
    const practiceProgress = calculateTotalProgress(practiceNodes);
    const executeProgress = calculateTotalProgress(executeNodes);

    return (
        <div className="min-h-screen p-8 text-center bg-gradient-to-br from-background via-background to-accent/5">
            <h1 className="text-4xl font-bold mb-12 text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent inline-block">
                {role.name} Roadmap
            </h1>

            {/* Phase 0: Before We Begin (Foundation) */}
            {foundationNodes.length > 0 && (
                <section className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex flex-col items-center mb-6">
                        <div className="flex items-center gap-4 mb-2">
                            <h2 className="text-2xl font-bold text-foreground">Before We Begin</h2>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${foundationProgress === 100 ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-muted/50 text-muted-foreground border-border'}`}>
                                {foundationProgress === 100 ? 'Ready to Start' : `${foundationProgress}% Prepared`}
                            </span>
                        </div>

                        {/* Smaller, subtler progress bar for Foundation */}
                        <div className="w-full max-w-sm h-1.5 bg-secondary rounded-full overflow-hidden opacity-80">
                            <div
                                className="h-full bg-foreground/70 transition-all duration-1000 ease-out"
                                style={{ width: `${foundationProgress}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex justify-center scroll-smooth px-4">
                        <RoadmapTree nodes={foundationNodes} />
                    </div>

                    {/* Divider */}
                    <div className="w-full max-w-sm mx-auto h-px bg-gradient-to-r from-transparent via-border to-transparent my-8" />
                </section>
            )}

            {/* Phase 1: Practice / Build */}
            <section className="mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-forwards">
                <div className="flex flex-col items-center mb-6">
                    <div className="flex items-center gap-4 mb-2">
                        <h2 className="text-2xl font-bold text-foreground">Phase 1: Practice & Build</h2>
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold border border-primary/20">
                            {practiceProgress}% Ready
                        </span>
                    </div>
                    <div className="w-full max-w-md h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-1000 ease-out"
                            style={{ width: `${practiceProgress}%` }}
                        />
                    </div>
                </div>

                <div className="flex justify-center scroll-smooth px-4">
                    <RoadmapTree nodes={practiceNodes} />
                </div>
            </section>

            {/* Divider */}
            <div className="w-full max-w-4xl mx-auto h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />

            {/* Phase 2: Execute */}
            <section className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-forwards opacity-90 hover:opacity-100 transition-opacity">
                <div className="flex flex-col items-center mb-6">
                    <div className="flex items-center gap-4 mb-2">
                        <h2 className="text-2xl font-bold text-foreground">Phase 2: Execute</h2>
                        <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-semibold border border-accent/20">
                            {executeProgress}% Complete
                        </span>
                    </div>
                    <div className="w-full max-w-md h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-accent transition-all duration-1000 ease-out"
                            style={{ width: `${executeProgress}%` }}
                        />
                    </div>
                </div>

                <ApplicationTabs applications={userApps} currentAppId={currentAppId} />

                <div className="flex justify-center scroll-smooth px-4">
                    <RoadmapTree nodes={executeNodes} key={currentAppId} />
                </div>
            </section>
        </div>
    );
}
