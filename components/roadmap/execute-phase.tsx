'use client';

import { useState, useTransition } from 'react';
import { RoadmapTree } from '@/components/roadmap/roadmap-tree';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Building2, ChevronDown } from 'lucide-react';
import { createApplication } from '@/app/actions/progress';
import { Checkbox } from '@/components/ui/checkbox'; // We need this? No, RoadmapTree handles it.
// Actually RoadmapTree renders TaskItem which calls toggleTask.
// PROBLEM: TaskItem calls `toggleTask` but doesn't know about `applicationId`.
// Solution: We need to pass `applicationId` down to RoadmapTree -> RoadmapNode -> TaskList -> TaskItem.
// OR use a Context.
// Since we are adding this now, passing props is cleanest.

interface Application {
    id: number;
    name: string;
}

interface ExecutePhaseProps {
    applications: Application[];
    nodes: any[]; // The generic node structure
    progressMap: Record<number, any>; // Map of taskId -> UserProgress for the CURRENT application (or all?)
    // Actually, passing "nodes" which already have "tasks" with "isCompleted" pre-calculated is how it works now.
    // BUT, that pre-calculation depends on the selected application.
    // So the Server Component needs to pass `nodes` tailored for EACH application? Or we fetch on demand?
    // User wants "1 by default".
    // If we have 5 applications, we probably don't want to fetch 5x the data payload initially if not needed.
    // But for < 10 apps, it's fine.
    // Better: The Page passes:
    // 1. List of Applications
    // 2. The Raw Nodes (structure)
    // 3. A Map of { applicationId: { taskId: progressRecord } }?
    // Then Client selects map based on active App ID.
}

// SIMPLIFICATION:
// Let's pass `allNodes` but `tasks` inside them will need to be hydrated with the CORRECT progress.
// Current `RoadmapTree` expects `nodes` where tasks have `isCompleted` etc.
// So we need:
// `structure`: The nodes and tasks (content only).
// `appProgress`: A dictionary: { appId: { taskId: { status: 'completed', answer: '...' } } }
// Then inside this component, we merge `structure` + `currentAppProgress` -> `nodes` for RoadmapTree.
// AND we need to Wrap `RoadmapTree` or pass a `onToggle` callback that includes `appId`.

import { Task } from './types';

export function ExecutePhase({
    initialApplications,
    practiceNodes,
    userId
}: {
    initialApplications: Application[],
    practiceNodes: any[], // Actually these are execute nodes structure-wise 
    userId: number
}) {
    // Wait, the Page calculated progress for the "Active" view?
    // If we want client-side switching, we need client-side data.
    // Let's rely on Server Actions to switch? e.g. URL query param `?appId=1`.
    // That is WAY simpler. "Execute Phase" component just renders the tabs, 
    // and clicking a tab does `router.push('?appId=2')`.
    // The Page component then reads `searchParams.appId` and filters the DB query.
    // This keeps logic on server.

    return null; // Placeholder as I rethink strategy in NEXT step.
}
