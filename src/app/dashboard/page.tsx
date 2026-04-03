"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { TranscriptInput } from "@/components/meetings/TranscriptInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, ArrowRight, LineChart } from "lucide-react";

export default function DashboardPage() {
  const [result, setResult] = useState<any>(null);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // No Firestore fetching required in this stable Demo Mode.
  // The state is handled locally for the current audit session.

  useEffect(() => {
    // Basic auth check only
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
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Intelligence Hub</h1>
            <p className="text-muted-foreground">
              {result 
                ? "Review your 7-indicator matrix audit report below." 
                : "Select an audit method to begin your demo analysis."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {result && (
              <Button 
                variant="outline" 
                onClick={() => setResult(null)} 
                className="flex items-center gap-2 animate-in fade-in duration-300"
              >
                <Plus className="h-4 w-4" />
                New Analysis
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8">
          {!result ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <MeetingInput type="audio" onResult={handleResult} />
              <MeetingInput type="video" onResult={handleResult} />
              <TranscriptInput onResult={handleResult} />
            </div>
          ) : (
            <div id="results" className="pt-4 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                  <span className="h-8 w-1 bg-primary rounded-full"></span>
                  Matrix Analysis Results
                </h2>
              </div>
              {/* Display the Scorecard Matrix exactly as it worked in stable condition */}
              {result.mediaType === 'transcript' ? (
                <TranscriptResults result={result.fullMatrixResult} />
              ) : (
                <MeetingResults result={result} />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
