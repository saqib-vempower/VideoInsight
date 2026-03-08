"use client";

import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sparkles, CheckCircle, Zap, Mail, MessageSquare, Video, LineChart, ArrowRight } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="p-6 flex items-center justify-between container mx-auto">
        <Link href="/" className="flex items-center gap-2 group transition-transform hover:scale-105 duration-300 animate-in fade-in slide-in-from-left duration-700">
          <Mail className="text-primary h-8 w-8 group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">InboxInsight</span>
        </Link>
        <div className="flex gap-4 items-center animate-in fade-in slide-in-from-right duration-700">
          <Link href="/login">
            <Button variant="ghost" className="hidden md:flex">
              Sign In
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="default">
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
              <h1 className="text-4xl md:text-6xl font-extrabold font-headline leading-tight tracking-tight text-primary animate-in fade-in slide-in-from-top-6 duration-1000 ease-out">
                AI-Powered Insights for Better <br /> 
                <span className="text-accent-foreground underline decoration-accent">✉️ Emails</span> & <span className="text-accent-foreground underline decoration-accent">🤝 Meetings</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200 fill-mode-both">
                Audit your professional communication with AI. Get instant quality scores, behavioral insights from recordings, and AI-powered rewrites that convert.
              </p>
            </div>

            <div className="flex justify-center pt-4 animate-in fade-in zoom-in-95 duration-1000 delay-500 fill-mode-both">
              <Link href="/login">
                <Button size="lg" className="h-14 px-12 text-xl gap-3 shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 duration-200">
                  Get Started 🚀
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-12 animate-in fade-in duration-1000 delay-700 fill-mode-both">
              {[
                { icon: Zap, text: "Instant Scoring" },
                { icon: CheckCircle, text: "Grammar Audit" },
                { icon: MessageSquare, text: "Clarity Boost" },
                { icon: Sparkles, text: "AI Rewrites" },
              ].map((feature, i) => (
                <div key={i} className="flex items-center justify-center gap-3 bg-card p-4 rounded-lg shadow-sm border border-border/50 hover:border-primary/50 hover:shadow-md transition-all duration-300">
                  <feature.icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Deep Dive */}
        <section className="space-y-16 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300 fill-mode-both">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold font-headline">The All-in-One Communication Quality Suite</h2>
            <p className="text-muted-foreground text-lg">
              InboxInsight uses cutting-edge AI to ensure your message is heard, understood, and actionable, whether it's an email or a multi-hour meeting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-t-4 border-t-primary shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Email Precision</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Stop worrying about how your email sounds. Our AI analyzes clarity, tone, and professionalism, catching passive-aggressive phrases before you hit send.
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-accent shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Video className="h-6 w-6 text-accent-foreground" />
                </div>
                <CardTitle>Meeting Intelligence</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Upload Zoom recordings or audio clips. We extract key decisions, action items, and even behavioral cues to tell you who dominated the conversation.
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-emerald-500 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-4">
                  <LineChart className="h-6 w-6 text-emerald-600" />
                </div>
                <CardTitle>History & Progress</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Track your communication scores over time. See how your professionalism improves and keep a searchable archive of all past audit results.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="bg-card rounded-2xl p-8 lg:p-16 border shadow-inner animate-in fade-in duration-1000 delay-500 fill-mode-both">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold font-headline">How InboxInsight Elevates Your Workflow</h2>
              <div className="space-y-8">
                {[
                  { 
                    step: "01", 
                    title: "Input Your Content", 
                    desc: "Paste your email draft or upload a meeting recording (audio or video) to our secure auditor." 
                  },
                  { 
                    step: "02", 
                    title: "AI Quality Audit", 
                    desc: "Gemini 2.5 analyzes your input against hundreds of professional communication standards in seconds." 
                  },
                  { 
                    step: "03", 
                    title: "Review & Refine", 
                    desc: "Get a detailed score breakdown, detected issues (like tangents or passive voice), and a perfect AI rewrite." 
                  }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 animate-in fade-in slide-in-from-left duration-700" style={{ animationDelay: `${i * 200}ms` }}>
                    <span className="text-4xl font-black text-primary/20 font-headline">{item.step}</span>
                    <div className="space-y-1">
                      <h4 className="font-bold text-lg">{item.title}</h4>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
               <div className="relative bg-background p-6 rounded-xl border flex flex-col gap-4 shadow-xl">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-400"></div>
                      <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                      <div className="h-3 w-3 rounded-full bg-emerald-400"></div>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">inbox-insight-analysis.json</span>
                  </div>
                  <div className="space-y-3 font-mono text-sm">
                    <p className="text-blue-500 animate-pulse">"overall_score": 9.2,</p>
                    <p className="text-emerald-600">"status": "highly_effective",</p>
                    <p className="text-amber-600">"suggestions": [</p>
                    <p className="pl-4">"Remove passive voice in paragraph 2",</p>
                    <p className="pl-4">"Clarify call-to-action deadlines"</p>
                    <p className="text-amber-600">]</p>
                  </div>
                  <div className="mt-4 pt-4 border-t flex items-center justify-between text-xs text-muted-foreground italic">
                    <span>Powered by Google Gemini 2.5 Flash</span>
                    <Sparkles className="h-3 w-3 text-primary animate-bounce" />
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center py-12 space-y-6 animate-in fade-in zoom-in-95 duration-1000">
          <h2 className="text-4xl font-black font-headline tracking-tight">Ready to master your communication?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Join thousands of professionals using InboxInsight to send clearer emails and lead more productive meetings.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="h-14 px-10 text-lg hover:scale-105 duration-200">
                Get Started for Free
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t py-12 text-muted-foreground bg-card">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <Mail className="text-primary h-6 w-6" />
              <span className="font-headline font-bold text-xl tracking-tight text-primary">InboxInsight</span>
            </div>
            <div className="flex gap-8 text-sm">
              <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link href="#" className="hover:text-primary transition-colors">Contact Support</Link>
            </div>
            <p className="text-sm">&copy; {new Date().getFullYear()} InboxInsight. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
