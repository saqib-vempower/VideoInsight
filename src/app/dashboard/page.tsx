"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { TranscriptInput } from "@/components/meetings/TranscriptInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { AIChatbox } from "@/components/dashboard/AIChatbox";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, LineChart } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [result, setResult] = useState<any>(null);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground font-medium">Initializing Analysis Engine...</p>
      </div>
    );
  }

  const handleResult = (res: any) => {
    setResult(res);
    // Scroll to results automatically
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <Navbar />

      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary tracking-tight">Intelligence Hub</h1>
            <p className="text-muted-foreground">
              {result 
                ? "Review your performance matrix audit report below." 
                : "Select an audit method to begin your zero-latency analysis."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/audit-dashboard">
              <Button variant="outline" className="flex items-center gap-2 border-primary/20 hover:bg-primary/5 transition-all hover:scale-105">
                <LineChart className="h-4 w-4 text-primary" />
                Audit Analytics
              </Button>
            </Link>
            {result && (
              <Button 
                variant="default" 
                onClick={() => setResult(null)} 
                className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-300 hover:scale-105 active:scale-95 shadow-lg"
              >
                <Plus className="h-4 w-4" />
                New Analysis
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8">
          {!result ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150 fill-mode-both">
                <MeetingInput type="audio" onResult={handleResult} />
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300 fill-mode-both">
                <MeetingInput type="video" onResult={handleResult} />
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-450 fill-mode-both">
                <TranscriptInput onResult={handleResult} />
              </div>
            </div>
          ) : (
            <div id="results" className="pt-4 space-y-8 animate-in fade-in zoom-in-[0.98] duration-1000">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                  <span className="h-8 w-1 bg-primary rounded-full animate-pulse"></span>
                  Real-time Matrix Scorecard
                </h2>
              </div>
              {result.mediaType === 'transcript' ? (
                <TranscriptResults result={result.fullMatrixResult} />
              ) : (
                <MeetingResults result={result} />
              )}
            </div>
          )}
        </div>
      </main>

      <AIChatbox />
    </div>
  );
}
