'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Briefcase, Trash2 } from 'lucide-react';
import { createApplication, deleteApplication } from '@/app/actions/progress';
import { useState, useTransition } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Application {
    id: number;
    name: string;
}

export function ApplicationTabs({ applications, currentAppId }: { applications: Application[], currentAppId: number | null }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newAppName, setNewAppName] = useState('');
    const [appToDelete, setAppToDelete] = useState<number | null>(null);

    const handleSwitch = (appId: number) => {
        const params = new URLSearchParams(searchParams);
        params.set('appId', appId.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    const handleCreate = () => {
        if (!newAppName.trim()) return;

        startTransition(async () => {
            await createApplication(newAppName);
            setNewAppName('');
            setIsDialogOpen(false);
        });
    };

    const handleDelete = async () => {
        if (!appToDelete) return;

        startTransition(async () => {
            await deleteApplication(appToDelete);
            // If we deleted the current active app, switch to Primary (or first available)
            // But we don't know the Primary ID easily here without looking it up.
            // Simpler: The server revalidates, but the URL param `appId` might persist.
            // If `appId` param becomes invalid, the Page component defaults to Primary.
            // So we just need to ensure we don't stay on the deleted ID if it is in URL.

            // Actually, if we delete the ACTIVE tab, we should push URL without appId to reset to default.
            if (currentAppId === appToDelete) {
                const params = new URLSearchParams(searchParams);
                params.delete('appId');
                router.push(`${pathname}?${params.toString()}`);
            }

            setAppToDelete(null);
        });
    }

    return (
        <div className="flex flex-col items-center mb-8">
            <div className="flex flex-wrap justify-center gap-2 mb-4">
                {applications.map(app => {
                    const isActive = currentAppId === app.id;
                    const isSystem = app.name === 'Primary Target'; // Hardcoded check or use logic

                    return (
                        <div key={app.id} className="relative group">
                            <Button
                                variant={isActive ? "default" : "outline"}
                                onClick={() => handleSwitch(app.id)}
                                className={`gap-2 pr-8 ${isActive ? 'bg-accent hover:bg-accent/90' : 'border-white/10 hover:bg-white/5'}`}
                            >
                                <Building2 className="h-4 w-4" />
                                {app.name}
                            </Button>
                            {!isSystem && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setAppToDelete(app.id);
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-red-400 transition-colors p-1"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </button>
                            )}
                        </div>
                    );
                })}

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="border-dashed border-white/20 hover:border-primary/50 text-muted-foreground hover:text-primary gap-2">
                            <Plus className="h-4 w-4" /> New Application
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-white/10">
                        <DialogHeader>
                            <DialogTitle>Track a New Application</DialogTitle>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                            <div className="space-y-2">
                                <Label>Company Name</Label>
                                <Input
                                    placeholder="e.g. Netflix, Uber..."
                                    value={newAppName}
                                    onChange={(e) => setNewAppName(e.target.value)}
                                    className="bg-background/50 border-white/10"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleCreate} disabled={isPending || !newAppName.trim()}>
                                {isPending ? 'Creating...' : 'Start Tracking'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {applications.length === 0 && (
                <p className="text-muted-foreground text-sm italic">
                    Start by creating an application to track your execution phase!
                </p>
            )}

            <Dialog open={!!appToDelete} onOpenChange={(open) => !open && setAppToDelete(null)}>
                <DialogContent className="bg-card border-white/10">
                    <DialogHeader>
                        <DialogTitle>Delete Application?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete this application tracker and all its progress. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAppToDelete(null)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
                            {isPending ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
