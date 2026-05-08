
"use client";

import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { 
  Sparkles, 
  CheckCircle, 
  Zap, 
  Video, 
  MessageSquare, 
  LineChart, 
  ArrowRight, 
  PlayCircle, 
  Mic, 
  Activity, 
  UserCheck, 
  ShieldCheck, 
  Clock, 
  BookOpen, 
  Presentation, 
  FileText,
  Twitter,
  Github,
  Linkedin,
  Mail,
  Globe,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { motion } from "framer-motion";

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/30 overflow-x-hidden">
      <header className="p-6 flex items-center justify-between container mx-auto">
        <Link href="/" className="flex items-center gap-2 group transition-transform hover:scale-105 duration-300 animate-in fade-in slide-in-from-left duration-700">
          <PlayCircle className="text-primary h-8 w-8 group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">Video Insight</span>
        </Link>
        <div className="flex gap-4 items-center animate-in fade-in slide-in-from-right duration-700">
          <Link href="/login">
            <Button variant="ghost" className="hover:bg-primary/5 transition-colors font-bold">
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 space-y-32">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center gap-12 py-12 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse" />
          
          <div className="space-y-8 max-w-4xl">
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest"
              >
                <Sparkles className="h-3 w-3" />
                Next-Gen Communication AI
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="text-5xl md:text-7xl font-extrabold font-headline leading-tight tracking-tight text-primary"
              >
                Master Your Presence with <br /> 
                <motion.span 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
                  className="text-foreground relative inline-block"
                >
                  Behavioral Intelligence
                  <motion.svg 
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.2, delay: 1 }}
                    className="absolute -bottom-2 left-0 w-full h-3 text-accent/60" 
                    viewBox="0 0 100 10" 
                    preserveAspectRatio="none"
                  >
                    <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" />
                  </motion.svg>
                </motion.span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto"
              >
                The only multimodal platform that audits video, audio, and transcripts against our proprietary behavioral matrix. Stop guessing and start growing.
              </motion.p>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4"
            >
              <Link href="/login">
                <Button size="lg" className="h-16 px-12 text-xl gap-3 shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 duration-300 group bg-primary">
                  Get Started
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Quality Matrix Section */}
        <section className="space-y-16">
          <div className="text-center space-y-4 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-10 duration-1000 fill-mode-both">
            <h2 className="text-4xl md:text-5xl font-black font-headline text-primary tracking-tighter">The Intelligence Quality Matrix</h2>
            <p className="text-muted-foreground text-lg font-medium">
              We break down every interaction into 7 core indicators, providing a definitive quality score based on professional behavioral science.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Clarity and Articulation",
                icon: Mic,
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                aspects: ["Pronunciation", "Pacing & Speed", "Simple Language"],
                how: "Ensures vocal presence is steady, clear, and easy to understand for any audience."
              },
              {
                title: "Tone and Engagement",
                icon: Activity,
                color: "text-rose-500",
                bg: "bg-rose-500/10",
                aspects: ["Audience Connection", "Energy Level", "Interactivity"],
                how: "Measures emotional resonance and the speaker's ability to maintain focus and enthusiasm."
              },
              {
                title: "Confidence & Presence",
                icon: Video,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                aspects: ["Eye Contact", "Posture", "Natural Gestures"],
                how: "Audits visual professionalism and body language alignment with verbal cues."
              },
              {
                title: "Knowledge & Expertise",
                icon: BookOpen,
                color: "text-amber-500",
                bg: "bg-amber-500/10",
                aspects: ["Depth", "Explanation Logic", "Query Handling"],
                how: "Evaluates content authority and the ability to structure complex information effectively."
              },
              {
                title: "Feedback Mechanism",
                icon: MessageSquare,
                color: "text-purple-500",
                bg: "bg-purple-500/10",
                aspects: ["Solicitation", "Follow-Up", "Real-Time Adjustments"],
                how: "Focuses on how the communicator interacts with and receives external input."
              },
              {
                title: "Follow-ups & Next Steps",
                icon: UserCheck,
                color: "text-cyan-500",
                bg: "bg-cyan-500/10",
                aspects: ["Clear Milestones", "Action Items", "Recaps"],
                how: "Analyzes the productivity of the meeting and the clarity of post-audit objectives."
              },
              {
                title: "Timing & Adherence",
                icon: Clock,
                color: "text-slate-500",
                bg: "bg-slate-500/10",
                aspects: ["Punctuality", "Ending on Time", "Engagement Gaps"],
                how: "Ensures time is respected and managed with professional efficiency."
              }
            ].map((indicator, i) => (
              <Card 
                key={i} 
                className="group hover:border-primary/50 transition-all duration-500 hover:shadow-2xl animate-in fade-in slide-in-from-bottom-8 fill-mode-both overflow-hidden cursor-default relative border-primary/10"
                style={{ animationDelay: `${(i + 2) * 100}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <CardHeader className="pb-3 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`h-14 w-14 ${indicator.bg} ${indicator.color} rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm`}>
                      <indicator.icon className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-xl font-headline group-hover:text-primary transition-colors tracking-tight">{indicator.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 relative z-10">
                  <div className="flex flex-wrap gap-2">
                    {indicator.aspects.map((aspect, j) => (
                      <span 
                        key={j} 
                        className="text-[10px] font-black uppercase tracking-widest bg-muted group-hover:bg-primary/10 px-2 py-1.5 rounded-md text-muted-foreground group-hover:text-primary transition-all duration-300"
                      >
                        {aspect}
                      </span>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-muted/50 group-hover:border-primary/20 text-sm text-muted-foreground italic leading-relaxed transition-colors">
                    <span className="font-black text-primary not-italic text-[10px] block mb-1 uppercase tracking-widest">BEHAVIORAL GOAL:</span>
                    {indicator.how}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center py-24 px-6 bg-primary/5 rounded-[3rem] border border-primary/10 shadow-inner space-y-8 animate-in fade-in zoom-in-95 duration-1000 fill-mode-both relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <ShieldCheck className="h-64 w-64 rotate-12" />
          </div>
          <h2 className="text-4xl md:text-6xl font-black font-headline tracking-tighter text-primary">Ready to benchmark <br/> your communication?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
            Join the elite circle of communicators using Video Insight to master every video call and presentation.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6 pt-4">
            <Link href="/login">
              <Button size="lg" className="h-16 px-12 text-xl hover:scale-110 active:scale-95 duration-300 shadow-2xl bg-primary font-bold">
                Get Started
              </Button>
            </Link>
          </div>
          <div className="pt-8 flex items-center justify-center gap-8 opacity-50">
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> No Credit Card Required</div>
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Instant Matrix Analysis</div>
          </div>
        </section>
      </main>

      <footer className="mt-24 border-t bg-card pt-20 pb-12 text-muted-foreground">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
            {/* Branding Column */}
            <div className="space-y-6">
              <Link href="/" className="flex items-center gap-2 group transition-all">
                <PlayCircle className="text-primary h-8 w-8 group-hover:rotate-12 transition-transform" />
                <span className="font-headline font-bold text-2xl tracking-tight text-primary">Video Insight</span>
              </Link>
              <p className="text-sm leading-relaxed font-medium">
                Pioneering behavioral communication intelligence. Our matrix helps professionals analyze and improve every interaction with surgical precision.
              </p>
              <div className="flex items-center gap-4">
                <Link href="#" className="p-2.5 bg-muted rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <Twitter className="h-4 w-4" />
                </Link>
                <Link href="#" className="p-2.5 bg-muted rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <Linkedin className="h-4 w-4" />
                </Link>
                <Link href="#" className="p-2.5 bg-muted rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <Github className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Product Column */}
            <div className="space-y-6">
              <h4 className="font-black text-primary uppercase tracking-[0.2em] text-[10px]">Intelligence Hub</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li><Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-2">AI Media Auditor</Link></li>
                <li><Link href="/dashboard" className="hover:text-primary transition-colors">Transcript Matrix</Link></li>
                <li><Link href="/audit-dashboard" className="hover:text-primary transition-colors">Behavioral Analytics</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Enterprise Portal</Link></li>
              </ul>
            </div>

            {/* Support Column */}
            <div className="space-y-6">
              <h4 className="font-black text-primary uppercase tracking-[0.2em] text-[10px]">Resources</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li><Link href="#" className="hover:text-primary transition-colors flex items-center gap-2"><Mail className="h-4 w-4" /> Expert Support</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors flex items-center gap-2"><Globe className="h-4 w-4" /> Documentation</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Best Practices</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">API Reference</Link></li>
              </ul>
            </div>

            {/* Legal Column */}
            <div className="space-y-6">
              <h4 className="font-black text-primary uppercase tracking-[0.2em] text-[10px]">Compliance</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li><Link href="#" className="hover:text-primary transition-colors">Privacy Shield</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Terms of Matrix</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Security Standards</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">GDPR Overview</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-muted/50 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
            <p>&copy; {new Date().getFullYear()} Video Insight Behavioral Systems. All rights reserved.</p>
            <div className="flex items-center gap-8">
              <span>Next Generation AI</span>
              <span className="h-1.5 w-1.5 bg-primary/30 rounded-full"></span>
              <span>Proprietary 7-Indicator Matrix</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
