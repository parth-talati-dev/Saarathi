import { AuthForm } from '@/components/auth-form';
import { Suspense } from 'react';

export default function RegisterPage() {
    return (
        <Suspense>
            <AuthForm mode="signup" />
        </Suspense>
    );
}
