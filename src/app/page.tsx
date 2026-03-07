"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { Sparkles, CheckCircle, Shield, Zap } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary h-8 w-8" />
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">ClarityCo-Pilot</span>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 space-y-8 max-w-2xl">
          <div className="space-y-4">
            <h1 className="text-5xl font-extrabold font-headline leading-tight tracking-tight text-primary">
              Write with <span className="text-accent-foreground underline decoration-accent">Confidence</span>, Powered by AI.
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Analyze your professional emails for clarity, tone, and professionalism. 
              Get instant scores, suggestions, and improved drafts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: Zap, text: "Instant Quality Scoring" },
              { icon: CheckCircle, text: "Tone & Grammar Check" },
              { icon: Shield, text: "Professional Standards Audit" },
              { icon: Sparkles, text: "AI-Powered Rewriting" },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 bg-card p-4 rounded-lg shadow-sm">
                <feature.icon className="h-6 w-6 text-primary" />
                <span className="font-medium">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 w-full max-w-md">
          <AuthForm />
        </div>
      </main>

      <footer className="mt-20 border-t py-12 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} ClarityCo-Pilot. All rights reserved.</p>
      </footer>
    </div>
  );
}