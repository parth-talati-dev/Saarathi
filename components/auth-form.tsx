'use client';

import { useActionState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { login, signup, type FormState } from '@/app/actions/auth';
import Link from 'next/link';

interface AuthFormProps {
    mode: 'login' | 'signup';
}

export function AuthForm({ mode }: AuthFormProps) {
    const [state, action, pending] = useActionState<FormState, FormData>(
        mode === 'login' ? login : signup,
        {}
    );

    const searchParams = useSearchParams();
    // const redirectUrl = searchParams.get('redirect') || '/dashboard'; // Logic handled in action for now

    return (
        <Card className="w-full max-w-sm glass border-white/10">
            <CardHeader>
                <CardTitle className="text-2xl">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</CardTitle>
                <CardDescription>
                    {mode === 'login'
                        ? 'Enter your email below to login to your account.'
                        : 'Enter your email below to create your account.'}
                </CardDescription>
            </CardHeader>
            <form action={action}>
                <CardContent className="grid gap-4">
                    {state?.message && (
                        <div className="text-red-500 text-sm">{state.message}</div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" placeholder="m@example.com" required />
                        {state?.errors?.email && (
                            <p className="text-red-500 text-xs">{state.errors.email}</p>
                        )}
                    </div>

                    {mode === 'signup' && (
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name (Optional)</Label>
                            <Input id="name" name="name" type="text" placeholder="John Doe" />
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required minLength={6} />
                        {state?.errors?.password && (
                            <p className="text-red-500 text-xs">{state.errors.password}</p>
                        )}
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                    <Button className="w-full" disabled={pending}>
                        {pending ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
                    </Button>

                    <div className="text-center text-sm">
                        {mode === 'login' ? (
                            <>
                                Don&apos;t have an account?{' '}
                                <Link href="/register" className="underline">
                                    Sign up
                                </Link>
                            </>
                        ) : (
                            <>
                                Already have an account?{' '}
                                <Link href="/login" className="underline">
                                    Sign in
                                </Link>
                            </>
                        )}
                    </div>
                </CardFooter>
            </form>
        </Card>
    );
}
