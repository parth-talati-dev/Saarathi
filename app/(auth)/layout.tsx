import { Logo } from '@/components/ui/logo';

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[url('/bg-grid.svg')] bg-fixed bg-center relative">
            <div className="absolute top-4 left-4 md:top-8 md:left-8">
                <Logo showText={true} />
            </div>
            <div className="absolute inset-0 bg-background/90 -z-10" />
            {children}
        </div>
    );
}
