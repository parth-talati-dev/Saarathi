'use server';

import { db } from '@/lib/db';
import { userProgress, applications } from '@/lib/schema';
import { getSession } from '@/lib/session';
import { eq, and, isNull } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function toggleTask(taskId: number, completed: boolean, applicationId: number | null = null) {
    const session = await getSession();
    if (!session || !session.userId) {
        throw new Error('Unauthorized');
    }

    const userId = session.userId as number;

    const existing = await db.query.userProgress.findFirst({
        where: (progress, { eq, and, isNull }) => and(
            eq(progress.userId, userId),
            eq(progress.taskId, taskId),
            applicationId ? eq(progress.applicationId, applicationId) : isNull(progress.applicationId)
        )
    });

    if (completed) {
        if (existing) {
            await db.update(userProgress).set({
                status: 'completed',
                completedAt: new Date(),
            }).where(eq(userProgress.id, existing.id));
        } else {
            await db.insert(userProgress).values({
                userId,
                taskId,
                applicationId: applicationId || null,
                completedAt: new Date(),
                status: 'completed',
                answer: null,
            });
        }
    } else {
        if (existing) {
            if (existing.answer) {
                await db.update(userProgress)
                    .set({ status: 'in_progress' })
                    .where(eq(userProgress.id, existing.id));
            } else {
                await db.delete(userProgress)
                    .where(eq(userProgress.id, existing.id));
            }
        }
    }

    revalidatePath('/roadmap/[slug]');
}

export async function updateTaskAnswer(taskId: number, answer: string, shouldComplete: boolean = true, applicationId: number | null = null) {
    const session = await getSession();
    if (!session || !session.userId) {
        throw new Error('Unauthorized');
    }

    const userId = session.userId as number;

    const existing = await db.query.userProgress.findFirst({
        where: (progress, { eq, and, isNull }) => and(
            eq(progress.userId, userId),
            eq(progress.taskId, taskId),
            applicationId ? eq(progress.applicationId, applicationId) : isNull(progress.applicationId)
        )
    });

    const isAnswerEmpty = !answer || answer.trim().length === 0;

    if (!isAnswerEmpty) {
        let status = 'completed';
        if (!shouldComplete) {
            status = existing?.status === 'completed' ? 'completed' : 'in_progress';
        }

        if (existing) {
            await db.update(userProgress).set({
                status,
                answer: answer.trim(),
                completedAt: new Date(),
            }).where(eq(userProgress.id, existing.id));
        } else {
            await db.insert(userProgress).values({
                userId,
                taskId,
                applicationId: applicationId || null,
                completedAt: new Date(),
                status: status,
                answer: answer.trim(),
            });
        }
    } else {
        if (!shouldComplete && existing?.status === 'completed') {
            await db.update(userProgress)
                .set({ answer: null, status: 'in_progress' })
                .where(eq(userProgress.id, existing.id));
        } else {
            if (existing) {
                if (existing.status === 'completed') {
                    await db.update(userProgress)
                        .set({ answer: null })
                        .where(eq(userProgress.id, existing.id));
                } else {
                    await db.delete(userProgress)
                        .where(eq(userProgress.id, existing.id));
                }
            }
        }
    }

    revalidatePath('/roadmap/[slug]');
}

export async function updateTaskMetadata(taskId: number, metadata: string, applicationId: number | null = null) {
    const session = await getSession();
    if (!session || !session.userId) {
        throw new Error('Unauthorized');
    }
    const userId = session.userId as number;

    const existing = await db.query.userProgress.findFirst({
        where: (progress, { eq, and, isNull }) => and(
            eq(progress.userId, userId),
            eq(progress.taskId, taskId),
            applicationId ? eq(progress.applicationId, applicationId) : isNull(progress.applicationId)
        )
    });

    if (existing) {
        await db.update(userProgress).set({
            metadata: metadata,
        }).where(eq(userProgress.id, existing.id));
    } else {
        await db.insert(userProgress).values({
            userId,
            taskId,
            applicationId: applicationId || null,
            completedAt: new Date(),
            status: 'in_progress', // Default to in_progress so it doesn't auto-complete
            answer: null,
            metadata: metadata,
        });
    }

    revalidatePath('/roadmap/[slug]');
}

export async function createApplication(name: string) {
    const session = await getSession();
    if (!session || !session.userId) {
        throw new Error('Unauthorized');
    }
    const userId = session.userId as number;

    await db.insert(applications).values({
        userId,
        name,
        createdAt: new Date(),
    });

    revalidatePath('/roadmap/[slug]');
}

export async function deleteApplication(applicationId: number) {
    const session = await getSession();
    if (!session || !session.userId) {
        throw new Error('Unauthorized');
    }
    const userId = session.userId as number;

    const [app] = await db.select().from(applications).where(and(
        eq(applications.id, applicationId),
        eq(applications.userId, userId)
    )).limit(1);

    if (!app) {
        throw new Error('Application not found');
    }

    if (app.name === 'Primary Target') {
        throw new Error('Cannot delete default application');
    }

    await db.delete(userProgress).where(eq(userProgress.applicationId, applicationId));

    await db.delete(applications).where(eq(applications.id, applicationId));

    revalidatePath('/roadmap/[slug]');
}
