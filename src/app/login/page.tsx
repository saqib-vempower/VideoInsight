
"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayCircle, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/30 p-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="flex flex-col items-center gap-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary transition-all duration-300">
              <ChevronLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top duration-700 hover:scale-105 transition-transform">
            <PlayCircle className="text-primary h-12 w-12" />
            <span className="font-headline font-bold text-4xl tracking-tight text-primary">Video Insight</span>
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-headline font-black text-foreground">Intelligence Portal</h2>
            <p className="text-muted-foreground font-medium">Log in to access your behavioral matrix analytics.</p>
          </div>
        </div>
        
        <div className="animate-in fade-in zoom-in-95 slide-in-from-bottom-10 duration-700 delay-200 fill-mode-both">
          <AuthForm />
        </div>
        
        <div className="flex flex-col items-center gap-4 pt-4 animate-in fade-in duration-1000 delay-500">
          <p className="text-center text-xs text-muted-foreground/60 uppercase tracking-widest font-black">
            Secure Enterprise Authentication
          </p>
          <div className="flex items-center gap-6 opacity-30">
            <div className="h-px w-12 bg-muted-foreground" />
            <span className="text-[10px] font-bold">FIREBASE SHIELDED</span>
            <div className="h-px w-12 bg-muted-foreground" />
          </div>
        </div>
      </div>
    </div>
  );
}
