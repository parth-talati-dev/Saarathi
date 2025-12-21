'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Task } from './types';
import { TaskList } from './task-list';

interface RoadmapNodeProps {
    title: string;
    progress: number;
    tasks: Task[];
}

export function RoadmapNode({ title, progress, tasks }: RoadmapNodeProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Status Color Logic
    const isCompleted = progress === 100;
    const isStarted = progress > 0;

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

            {/* Task Modal (Simple Native Dialog or custom overlay for now to avoid dragging in Radix Dialog just yet, to allow detailed custom styling easily) */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg bg-card border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col text-left"
                    >
                        <div className="p-6 border-b border-white/10 flex justify-between items-center">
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
                            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>✕</Button>
                        </div>

                        <div className="p-6 overflow-y-auto">
                            <TaskList tasks={tasks} />
                        </div>
                    </motion.div>
                </div>
            )}
        </>
    );
}
