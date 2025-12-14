import { db } from '@/lib/db';
import { roles } from '@/lib/schema';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Code2, BrainCircuit } from 'lucide-react';

export default async function DashboardPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const allRoles = await db.select().from(roles).all();

    return (
        <div className="container mx-auto py-10 px-4">
            <h1 className="text-4xl font-bold mb-2 tracking-tight">Select your Path</h1>
            <p className="text-muted-foreground mb-8 text-lg">
                Choose the role you are preparing for to generate your personalized roadmap.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allRoles.map((role) => (
                    <Link href={`/roadmap/${role.slug}`} key={role.id} className="block group">
                        <Card className="h-full glass border-white/5 bg-white/5 transition-all hover:border-primary/50 hover:bg-white/10 hover:scale-[1.02]">
                            <CardHeader>
                                <div className="mb-4 h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                                    {role.slug === 'sdet' ? (
                                        <Code2 className="h-6 w-6" />
                                    ) : (
                                        <BrainCircuit className="h-6 w-6" />
                                    )}
                                </div>
                                <CardTitle className="text-xl group-hover:text-primary transition-colors">
                                    {role.name}
                                </CardTitle>
                                <CardDescription className="text-base">
                                    {role.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center text-sm font-medium text-primary opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0">
                                    Start Roadmap <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
