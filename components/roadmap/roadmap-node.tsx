'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Task } from './types';
import { TaskList } from './task-list';
import { ProjectSelector } from './project-selector';
import { updateTaskMetadata } from '@/app/actions/progress';
import { useRouter } from 'next/navigation';

interface RoadmapNodeProps {
    title: string;
    progress: number;
    tasks: Task[];
}

export function RoadmapNode({ title, progress, tasks }: RoadmapNodeProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);
    // Find the project tasks
    const scratchTask = tasks.find(t => t.content.includes('project from scratch'));
    const apiTask = tasks.find(t => t.content.includes('API Test Suite'));

    const router = useRouter(); // Initialize router

    const handleAssignProject = async (pTitle: string, pLink: string, targetKeyword: 'scratch' | 'api') => {
        const targetTask = targetKeyword === 'scratch' ? scratchTask : apiTask;

        if (!targetTask) {
            console.error('RoadmapNode: Target task not found for keyword:', targetKeyword);
            return;
        }

        const metadata = JSON.stringify({
            assignedProject: { title: pTitle, link: pLink }
        });

        // Call server action to update DB
        await updateTaskMetadata(targetTask.id, metadata, targetTask.applicationContextId);

        // Force refresh to update UI
        router.refresh();
    };

    // Status Color Logic
    const isCompleted = progress === 100;
    const isStarted = progress > 0;

    // Check if any project is already assigned
    const isAnyProjectAssigned = scratchTask?.metadata || apiTask?.metadata;

    return (
        <>
            <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="cursor-pointer relative group z-10"
            >
                <div className={`
          w-64 p-4 rounded-xl border backdrop-blur-md transition-all duration-300
          ${isCompleted
                        ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                        : isStarted
                            ? 'bg-card/80 border-primary/50 shadow-[0_0_10px_rgba(99,102,241,0.1)]'
                            : 'bg-card/40 border-white/10 hover:border-white/20'
                    }
        `}>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-sm truncate pr-2">{title.replace(/\[([^\]]+)\]\([^)]+\)/g, '')}</h3>
                        {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
                        ) : (
                            <span className="text-xs text-muted-foreground font-mono">{Math.round(progress)}%</span>
                        )}
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-primary"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                    </div>
                </div>
            </motion.div>

            {/* Task Modal - uses Portal to escape stacking contexts */}
            {mounted && isOpen && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-2xl bg-card border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-left"
                    >
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-card/50 backdrop-blur-md sticky top-0 z-10">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                {(() => {
                                    // Split by markdown link pattern: [label](url)
                                    const parts = title.split(/(\[[^\]]+\]\([^)]+\))/g);
                                    return parts.map((part, i) => {
                                        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                                        if (match) {
                                            return (
                                                <a
                                                    key={i}
                                                    href={match[2]}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary hover:underline text-base font-normal"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {match[1]}
                                                </a>
                                            );
                                        }
                                        return <span key={i}>{part}</span>;
                                    });
                                })()}
                            </h2>
                            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="hover:bg-white/10 transition-colors">✕</Button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                            {title === 'Projects' && <ProjectSelector onAssignProject={handleAssignProject} isAnyAssigned={!!isAnyProjectAssigned} />}
                            <TaskList tasks={tasks} />
                        </div>
                    </motion.div>
                </div>,
                document.body
            )}

        </>
    );
}
