import { Logo } from '@/components/ui/logo';
import { logout } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import Link from 'next/link';

export default function RoadmapLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col">
            <header className="border-b border-white/10 bg-background/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto h-16 flex items-center justify-between px-4">
                    <Logo />

                    <div className="flex items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                                Dashboard
                            </Button>
                        </Link>

                        <form action={logout}>
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                                <LogOut className="mr-2 h-4 w-4" />
                                Sign Out
                            </Button>
                        </form>
                    </div>
                </div>
            </header>
            <main className="flex-1 bg-[url('/bg-grid.svg')] bg-fixed bg-center">
                <div className="absolute inset-0 bg-background/90 -z-10 fixed" />
                {children}
            </main>
        </div>
    );
}
