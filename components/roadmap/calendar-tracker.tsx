'use client';

import { useState, useTransition } from 'react';
import { updateTaskAnswer } from '@/app/actions/progress';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths, getDay } from 'date-fns';

interface CalendarTrackerProps {
    taskId: number;
    initialData?: string | null; // JSON string of completed dates []
}

export function CalendarTracker({ taskId, initialData }: CalendarTrackerProps) {
    const [isPending, startTransition] = useTransition();

    // Parse completed dates
    const [completedDates, setCompletedDates] = useState<string[]>(() => {
        try {
            return initialData ? JSON.parse(initialData) : [];
        } catch {
            return [];
        }
    });

    // View State
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const toggleDate = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        let newDates = [...completedDates];

        if (newDates.includes(dateStr)) {
            newDates = newDates.filter(d => d !== dateStr);
        } else {
            newDates.push(dateStr);
        }

        setCompletedDates(newDates);

        // Save
        startTransition(async () => {
            // We store the array of dates stringified
            // We do NOT mark the task complete (or maybe we do if streak > X? For now just track)
            // The prompt implies ticking days.
            // Let's mark 'completed' if at least one day is ticked? Or just independent?
            // "can tick or cross the days user practiced that block"
            // Let's pass 'false' for shouldComplete to keep it as an ongoing tracker? 
            // Or 'true' if we consider tracking started?
            // Let's keep it 'true' so the task shows progress, but maybe just use the tracker.
            // Actually, for a tracker, it's never "done".
            // I'll pass 'false' to avoid green checkmark overriding the UI? 
            // Or pass 'true' if length > 0.
            await updateTaskAnswer(taskId, JSON.stringify(newDates), newDates.length > 0);
        });
    };

    // Calendar Generation
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Padding for start of month
    const startDayOfWeek = getDay(monthStart); // 0 = Sunday
    const paddingDays = Array(startDayOfWeek).fill(null);

    return (
        <div className="p-4 border border-white/10 rounded-xl bg-white/5 max-w-sm mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1 hover:bg-white/10 rounded">
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="font-semibold text-sm">
                    {format(currentMonth, 'MMMM yyyy')}
                </div>
                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1 hover:bg-white/10 rounded">
                    <ChevronRight className="h-4 w-4" />
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2 text-muted-foreground">
                <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
            </div>
            <div className="grid grid-cols-7 gap-1">
                {paddingDays.map((_, i) => (
                    <div key={`pad-${i}`} />
                ))}
                {daysInMonth.map(date => {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const isSelected = completedDates.includes(dateStr);
                    const isCurrentDay = isToday(date);

                    return (
                        <button
                            key={dateStr}
                            onClick={() => toggleDate(date)}
                            disabled={isPending}
                            className={cn(
                                "h-8 w-8 rounded-full flex items-center justify-center text-xs transition-all relative group",
                                isSelected
                                    ? "bg-green-500/20 text-green-400 border border-green-500/50"
                                    : "hover:bg-white/10 text-foreground/80",
                                isCurrentDay && !isSelected && "border border-primary text-primary"
                            )}
                        >
                            {format(date, 'd')}
                            {isSelected && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Check className="h-4 w-4" />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 text-xs text-center text-muted-foreground">
                {completedDates.length} days practiced
            </div>
        </div>
    );
}
