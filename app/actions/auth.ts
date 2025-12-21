'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { compare, hash } from 'bcryptjs';
import { createSession, deleteSession } from '@/lib/session';
import { redirect } from 'next/navigation';

const SignupSchema = z.object({
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
    name: z.string().optional(),
});

const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export type FormState = {
    errors?: {
        email?: string[];
        password?: string[];
        form?: string[];
    };
    message?: string;
};

export async function signup(prevState: FormState, formData: FormData) {
    const validatedFields = SignupSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
        name: formData.get('name'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { email, password, name } = validatedFields.data;

    // Check if user exists
    const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser) {
        return {
            errors: {
                email: ['User with this email already exists.'],
            },
        };
    }

    // Hash password
    const hashedPassword = await hash(password, 10);

    // Create user
    try {
        const [user] = await db.insert(users).values({
            email,
            passwordHash: hashedPassword,
            name: name || null,
        }).returning();

        await createSession(user.id);
    } catch (error) {
        return {
            message: 'Database Error: Failed to create user.',
        };
    }

    redirect('/dashboard');
}

export async function login(prevState: FormState, formData: FormData) {
    const validatedFields = LoginSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { email, password } = validatedFields.data;

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
        return {
            message: 'Invalid email or password',
        }
    }

    const passwordMatch = await compare(password, user.passwordHash);
    if (!passwordMatch) {
        return {
            message: 'Invalid email or password',
        }
    }

    await createSession(user.id);
    redirect('/dashboard');
}

export async function logout() {
    await deleteSession();
    redirect('/login');
}
