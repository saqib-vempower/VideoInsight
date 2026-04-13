
"use client";

import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sparkles, CheckCircle, Zap, Video, MessageSquare, LineChart, ArrowRight, PlayCircle, Mic, Activity, UserCheck, ShieldCheck, Clock, BookOpen, Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30 overflow-x-hidden">
      <header className="p-6 flex items-center justify-between container mx-auto">
        <Link href="/" className="flex items-center gap-2 group transition-transform hover:scale-105 duration-300 animate-in fade-in slide-in-from-left duration-700">
          <PlayCircle className="text-primary h-8 w-8 group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">Video Insight</span>
        </Link>
        <div className="flex gap-4 items-center animate-in fade-in slide-in-from-right duration-700">
          <Link href="/login">
            <Button variant="ghost" className="hidden md:flex hover:bg-primary/5 transition-colors">
              Sign In
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="default" className="shadow-md hover:shadow-lg transition-all active:scale-95">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 space-y-24">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center gap-12 py-12">
          <div className="space-y-8 max-w-4xl">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-extrabold font-headline leading-tight tracking-tight text-primary animate-in fade-in slide-in-from-top-8 duration-1000 ease-out fill-mode-both">
                AI-Powered Behavioral Insights for <br /> 
                <span className="text-accent-foreground underline decoration-accent decoration-4 underline-offset-4 inline-block hover:scale-110 transition-transform cursor-default">🤝 Meetings</span> & <span className="text-accent-foreground underline decoration-accent decoration-4 underline-offset-4 inline-block hover:scale-110 transition-transform cursor-default">🎙️ Presentations</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 fill-mode-both">
                Audit your professional recordings with multimodal AI. Get instant quality scores, body language analysis, and executive summaries that drive results.
              </p>
            </div>

            <div className="flex justify-center pt-4 animate-in fade-in zoom-in-95 duration-1000 delay-500 fill-mode-both">
              <Link href="/login">
                <Button size="lg" className="h-16 px-12 text-xl gap-3 shadow-xl hover:shadow-2xl transition-all hover:scale-110 active:scale-90 duration-300 group">
                  Audit Now 🚀
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Quality Matrix Section */}
        <section className="space-y-12">
          <div className="text-center space-y-4 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-10 duration-1000 fill-mode-both">
            <h2 className="text-4xl font-black font-headline text-primary">Virtual Presentation Quality Matrix</h2>
            <p className="text-muted-foreground text-lg">
              Our AI evaluates every video based on 7 critical quality indicators to ensure professional excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Clarity and Articulation",
                icon: Mic,
                aspects: ["Pronunciation", "Pacing and Speed", "Simple & Concise Language"],
                how: "Speak clearly, maintain steady natural rhythm, and use short sentences."
              },
              {
                title: "Tone and Engagement",
                icon: Activity,
                aspects: ["Audience Connection", "Energy & Enthusiasm", "Interactive Content"],
                how: "Ask questions regularly, engage with vibe checks, and maintain a formal tone."
              },
              {
                title: "Confidence & Body Language",
                icon: Video,
                aspects: ["Posture", "Eye Contact", "Gestures"],
                how: "Keep camera at eye level, use virtual backgrounds, and maintain eye contact."
              },
              {
                title: "Knowledge and Expertise",
                icon: BookOpen,
                aspects: ["Depth of Understanding", "Clear Explanations", "Query Management"],
                how: "Speak beyond the slides, summarize takeaways, and manage chat queries efficiently."
              },
              {
                title: "Feedback Mechanism",
                icon: MessageSquare,
                aspects: ["Final Feedback", "Timely Follow-Up", "Real-Time Feedback"],
                how: "Schedule and share polls promptly. Address feedback quickly and consistently."
              },
              {
                title: "Clarifications & Follow-ups",
                icon: UserCheck,
                aspects: ["Encouraging Questions", "Clear Milestones", "Concise Responses"],
                how: "Create a welcoming environment, share weekly milestones, and recap key points."
              },
              {
                title: "Timing",
                icon: Clock,
                aspects: ["Interaction Time", "Joining on Time", "Ending on Time"],
                how: "Allocate specific time for Q&A, send reminders, and stick to the agenda."
              }
            ].map((indicator, i) => (
              <Card 
                key={i} 
                className="group hover:border-primary/50 transition-all duration-500 hover:shadow-2xl animate-in fade-in slide-in-from-bottom-8 fill-mode-both overflow-hidden"
                style={{ animationDelay: `${(i + 4) * 150}ms` }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <indicator.icon className="h-24 w-24 -mr-8 -mt-8 rotate-12" />
                </div>
                <CardHeader className="pb-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 group-hover:rotate-6">
                      <indicator.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-xl font-headline group-hover:text-primary transition-colors">{indicator.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 relative z-10">
                  <div className="flex flex-wrap gap-2">
                    {indicator.aspects.map((aspect, j) => (
                      <span key={j} className="text-[10px] font-bold uppercase tracking-wider bg-muted group-hover:bg-primary/5 px-2 py-1 rounded-md text-muted-foreground group-hover:text-primary transition-colors">
                        {aspect}
                      </span>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-muted group-hover:border-primary/20 text-sm text-muted-foreground italic transition-colors">
                    <span className="font-bold text-primary not-italic text-xs block mb-1 uppercase tracking-tighter">GOAL:</span>
                    {indicator.how}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center py-20 px-6 bg-primary/5 rounded-[2rem] border border-primary/10 shadow-inner space-y-8 animate-in fade-in zoom-in-95 duration-1000 fill-mode-both">
          <h2 className="text-4xl md:text-5xl font-black font-headline tracking-tight text-primary">Ready to audit your communication?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Join thousands of professionals using Video Insight to lead better, speak clearer, and present with absolute confidence.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6 pt-4">
            <Link href="/login">
              <Button size="lg" className="h-16 px-12 text-xl hover:scale-110 active:scale-95 duration-300 shadow-2xl bg-primary">
                Get Started for Free
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-16 px-12 text-xl border-primary/20 hover:bg-primary/5 duration-300">
                View Sample Audit
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t py-16 text-muted-foreground bg-card">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <PlayCircle className="text-primary h-8 w-8" />
              <span className="font-headline font-bold text-2xl tracking-tight text-primary">Video Insight</span>
            </div>
            <div className="flex flex-wrap justify-center gap-12 text-sm font-medium">
              <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link href="#" className="hover:text-primary transition-colors">Contact Support</Link>
            </div>
            <p className="text-sm opacity-60 font-medium">&copy; {new Date().getFullYear()} Video Insight. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
