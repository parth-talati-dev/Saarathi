import Link from "next/link";
import { createApplication } from '@/app/actions/progress';
import { getSession } from '@/lib/session';
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { CheckCircle2, LineChart, Map, Rocket } from "lucide-react";

export default async function Home() {
  const session = await getSession();
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden relative">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-full h-[500px] bg-gradient-to-tl from-accent/10 via-transparent to-transparent pointer-events-none" />

      {/* Navbar */}
      <header className="container mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <Logo />
        <div className="flex items-center gap-4">
          {session ? (
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Log in</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 container mx-auto px-6 flex flex-col items-center justify-center text-center py-20 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-accent mb-6 animate-fade-in-up">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
          Now supporting SDET & ML Engineering
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/50">
          Crack Your Technical <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Dream Interview</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Your personalized, step-by-step roadmap to mastering technical interviews. Track progress, prepare stories, and conquer the process with <span className="text-foreground font-semibold">Saarathi</span>.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-20">
          <Link href="/dashboard">
            <Button size="lg" className="h-12 px-8 text-lg bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all hover:scale-105">
              Start Your Journey <Rocket className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="#features">
            <Button size="lg" variant="outline" className="h-12 px-8 text-lg border-white/10 hover:bg-white/5 hover:text-white transition-all">
              Learn More
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl text-left">
          <FeatureCard
            icon={<Map className="h-6 w-6 text-primary" />}
            title="Structured Roadmaps"
            description="Role-specific paths (SDET, ML) broken down into manageable phases and tasks."
          />
          <FeatureCard
            icon={<CheckCircle2 className="h-6 w-6 text-accent" />}
            title="Progress Tracking"
            description="Mark tasks as complete, add personal notes, and visualize your readiness."
          />
          <FeatureCard
            icon={<LineChart className="h-6 w-6 text-green-400" />}
            title="Behavioral Prep"
            description="Dedicated sections for STAR method stories, culture fit, and soft skills."
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Logo />
            <span className="mx-2">|</span>
            <span>© 2024 Saarathi Inc.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors hover:bg-white/10 group">
      <div className="mb-4 p-3 rounded-xl bg-background/50 w-fit group-hover:scale-110 transition-transform duration-300 border border-white/5">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  )
}
