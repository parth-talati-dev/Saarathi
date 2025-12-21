'use client';

import { RoadmapNode } from '@/components/roadmap/roadmap-node';
import { Task } from './types';

interface NodeProps {
    id: number;
    title: string;
    description: string | null;
    tasks: Task[];
    children: NodeProps[];
    calculatedProgress: number;
}

export function RoadmapTree({ nodes }: { nodes: NodeProps[] }) {
    return (
        <div className="w-fit max-w-full mx-auto overflow-x-auto p-4 no-scrollbar">
            <div className="flex flex-row items-start min-w-max">
                {nodes.map((node, index) => (
                    <div key={node.id} className="flex flex-row items-start">
                        <TreeNode node={node} />
                        {index < nodes.length - 1 && (
                            <div className="w-16 flex items-center justify-center mt-10 px-2">
                                <ArrowRight className="text-muted-foreground/30 w-full h-6" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function ArrowRight({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
        </svg>
    )
}

function ArrowDown({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14" />
            <path d="M19 12l-7 7-7-7" />
        </svg>
    )
}

function TreeNode({ node }: { node: NodeProps }) {
    return (
        <div className="flex flex-col items-center relative">
            <RoadmapNode
                title={node.title}
                progress={node.calculatedProgress}
                tasks={node.tasks}
            />

            {node.children.length > 0 && (
                <>
                    {/* Arrow Down to children */}
                    <div className="h-8 flex items-center justify-center my-1 text-muted-foreground/30">
                        <ArrowDown className="w-6 h-full" />
                    </div>

                    <div className="flex gap-8 relative">
                        {/* Horizontal connector logic for branching */}
                        {node.children.length > 1 && (
                            <div className="absolute top-0 w-full h-0.5 bg-transparent">
                                {/* We keep the complex bracket logic or simplify? 
                                     The existing code drew brackets. 
                                     Let's keep the brackets but maybe add small arrows? 
                                     The user asked to remove "useless lines" OR turn into arrows.
                                     For branching, lines are useful. 
                                     I will just keep the bracket logic for now but ensure it looks connected.
                                 */}
                            </div>
                        )}

                        {/* Re-implementing the bracket logic from original code because I am replacing the block */}
                        {node.children.map((child, index) => (
                            <div key={child.id} className="flex flex-col items-center relative">
                                {/* Top connector for child */}
                                {node.children.length > 1 && (
                                    <>
                                        {/* Horizontal Top Bar Segments */}
                                        <div className={`absolute top-0 h-0.5 bg-muted-foreground/30 
                        ${index === 0 ? 'w-[50%] right-0' : ''}
                        ${index === node.children.length - 1 ? 'w-[50%] left-0' : ''}
                        ${index > 0 && index < node.children.length - 1 ? 'w-full' : ''}
                      `}
                                            style={{ top: '-10px' }} // Lift up
                                        />
                                        {/* Vertical line down to child node */}
                                        <div className="h-4 w-0.5 bg-muted-foreground/30 -mt-2.5 mb-2 relative">
                                            {/* Optional: Add small arrow head here? */}
                                        </div>
                                    </>
                                )}

                                <TreeNode node={child} />
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
