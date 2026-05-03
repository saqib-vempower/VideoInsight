"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { TranscriptInput } from "@/components/meetings/TranscriptInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Plus, 
  Loader2, 
  LineChart, 
  ShieldCheck, 
  Zap, 
  Activity, 
  Target, 
  Search,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [result, setResult] = useState<any>(null);
  const [greeting, setGreeting] = useState("Welcome");
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  // Fetch the user's Firestore profile to get their name
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  // Handle dynamic greeting logic on client to avoid hydration mismatch
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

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

  const userName = profile?.name || user.displayName || "Communicator";

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-x-hidden">
      <Navbar />

      <main className="flex-1 container mx-auto px-6 py-8 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
               <Sparkles className="h-5 w-5 text-primary animate-pulse" />
               <span className="text-xs font-black uppercase tracking-widest text-primary">Behavioral Intelligence Hub</span>
            </div>
            <h1 className="text-4xl font-headline font-black text-foreground tracking-tight flex items-baseline gap-3">
              {greeting}, <span className="text-primary">{userName}</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              {result 
                ? "Review your detailed performance scorecard below." 
                : "Select an audit method to begin a comprehensive behavioral analysis of your media."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/audit-dashboard">
              <Button variant="outline" className="flex items-center gap-2 border-primary/20 hover:bg-primary/5 transition-all hover:scale-105 shadow-sm">
                <LineChart className="h-4 w-4 text-primary" />
                Audit Analytics Matrix
              </Button>
            </Link>
            {result && (
              <Button 
                variant="default" 
                onClick={() => setResult(null)} 
                className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-300 hover:scale-105 active:scale-95 shadow-lg bg-primary"
              >
                <Plus className="h-4 w-4" />
                New Analysis
              </Button>
            )}
          </div>
        </header>

        {!result ? (
          <div className="space-y-12">
            {/* Main Audit Inputs */}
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

            {/* Educational Content Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
              <Card className="bg-primary/5 border-primary/10 shadow-sm animate-in fade-in slide-in-from-left duration-1000 delay-500 fill-mode-both">
                <CardHeader>
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Audio Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Focuses on vocal variety, pacing, and pronunciation. Our AI isolates verbal markers to evaluate engagement and authority without visual bias.
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-primary" /> Pacing Analysis</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-primary" /> Tone Consistency</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-primary" /> Articulation Quality</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-accent/5 border-accent/10 shadow-sm animate-in fade-in slide-in-from-bottom duration-1000 delay-600 fill-mode-both">
                <CardHeader>
                  <CardTitle className="text-lg font-headline flex items-center gap-2 text-accent-foreground">
                    <Activity className="h-5 w-5" />
                    Video Presence
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Analyzes visual cues, including posture, eye contact, and gestures. Combines visual behavior with audio data for a 360° behavioral audit.
                   <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-accent-foreground" /> Eye-Level Posture</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-accent-foreground" /> Natural Gesture Flow</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-accent-foreground" /> Presentation Rhythm</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-muted/30 border-muted-foreground/10 shadow-sm animate-in fade-in slide-in-from-right duration-1000 delay-700 fill-mode-both">
                <CardHeader>
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    Transcript Clarity
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Evaluates content structure, simple language usage, and knowledge depth based purely on text. Ideal for post-meeting documentation audits.
                   <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-muted-foreground" /> Structural Logic</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-muted-foreground" /> Complexity Score</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-muted-foreground" /> Goal Alignment</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Matrix Quick Reference */}
            <section className="bg-card rounded-2xl border p-8 space-y-6 animate-in fade-in zoom-in-95 duration-1000 delay-800 fill-mode-both">
               <div className="flex items-center gap-3">
                  <Target className="h-8 w-8 text-primary" />
                  <div>
                    <h2 className="text-2xl font-headline font-bold">The 7-Indicator Matrix</h2>
                    <p className="text-muted-foreground">Every audit is cross-referenced against our proprietary behavioral standards.</p>
                  </div>
               </div>
               <div className="flex flex-wrap gap-3">
                 {[
                   "Clarity & Articulation", 
                   "Tone & Engagement", 
                   "Confidence & Body Language", 
                   "Knowledge & Expertise", 
                   "Feedback Mechanism", 
                   "Follow-ups", 
                   "Timing"
                 ].map((indicator, i) => (
                   <span key={i} className="px-4 py-2 bg-muted rounded-full text-xs font-bold uppercase tracking-wider text-muted-foreground border hover:border-primary hover:text-primary transition-all cursor-default">
                     {indicator}
                   </span>
                 ))}
               </div>
            </section>
          </div>
        ) : (
          <div id="results" className="pt-4 space-y-8 animate-in fade-in zoom-in-[0.98] duration-1000">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-headline font-black flex items-center gap-3">
                <span className="h-10 w-1.5 bg-primary rounded-full animate-pulse"></span>
                Matrix Scorecard Analysis
              </h2>
            </div>
            {result.mediaType === 'transcript' ? (
              <TranscriptResults result={result.fullMatrixResult} />
            ) : (
              <MeetingResults result={result} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
