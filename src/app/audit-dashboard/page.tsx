
"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Loader2, 
  BarChart3, 
  History, 
  Calendar, 
  ArrowLeft, 
  ChevronRight, 
  Target, 
  TrendingUp,
  FileText,
  Video,
  Mic,
  Activity
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { ScoreChart } from "@/components/dashboard/ScoreChart";

export default function AuditDashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);

  const auditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "users", user.uid, "meetingAudits"),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user]);

  const { data: audits, isLoading } = useCollection(auditsQuery);

  if (isUserLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const allAudits = audits || [];
  
  // Calculate aggregate metrics
  const totalAudits = allAudits.length;
  const avgScore = totalAudits > 0 
    ? Math.round(allAudits.reduce((acc, curr) => {
        const scores = Object.values(curr.scores || {}) as number[];
        const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        return acc + avg;
      }, 0) / totalAudits * 10) / 10
    : 0;

  // Most recent scores for radar/bar chart
  const recentScores = allAudits.length > 0 ? allAudits[0].scores : {
    clarity: 0,
    productivity: 0,
    participation: 0,
    actionability: 0,
    tone: 0,
    structure: 0
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <h1 className="text-3xl font-headline font-black text-primary">Audit Analytics Dashboard</h1>
            </div>
            <p className="text-muted-foreground">Comprehensive overview of your professional communication quality and historical scorecards.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/history">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Full History
              </Button>
            </Link>
          </div>
        </header>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-primary shadow-sm hover:scale-[1.02] transition-transform">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Global Avg Score
                <Target className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{avgScore}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Weighted matrix average</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 shadow-sm hover:scale-[1.02] transition-transform">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Audits Completed
                <BarChart3 className="h-4 w-4 text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-emerald-600">{totalAudits}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Recorded and audited sessions</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent shadow-sm hover:scale-[1.02] transition-transform">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Quality Trend
                <TrendingUp className="h-4 w-4 text-accent-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-accent-foreground">Stable</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Performance consistency index</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-sm hover:scale-[1.02] transition-transform">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Last Audit
                <Calendar className="h-4 w-4 text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold pt-1">
                {allAudits[0]?.createdAt ? format(new Date(allAudits[0].createdAt), 'MMM d, yyyy') : 'N/A'}
              </div>
              <p className="text-[10px] font-medium text-muted-foreground mt-2 uppercase tracking-tighter">Most recent behavioral scan</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Charts Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Latest Audit Benchmarks
              </CardTitle>
              <CardDescription>Visual breakdown of the most recently analyzed session.</CardDescription>
            </CardHeader>
            <CardContent>
              {totalAudits > 0 ? (
                <div className="pt-4">
                  <ScoreChart scores={recentScores} />
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground italic">No data available yet. Perform an audit to see analytics.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Audit Data Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Audit Log
              </CardTitle>
              <CardDescription>Quick access to individual scorecards.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[450px] overflow-y-auto divide-y">
                {allAudits.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No audits found.</div>
                ) : (
                  allAudits.map((audit) => (
                    <div 
                      key={audit.id} 
                      className="p-4 hover:bg-muted/50 transition-colors flex items-center justify-between group cursor-pointer"
                      onClick={() => setSelectedAudit(audit)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${audit.mediaType === 'transcript' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent-foreground'}`}>
                          {audit.mediaType === 'transcript' ? <FileText className="h-4 w-4" /> : (audit.mediaType === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />)}
                        </div>
                        <div>
                          <p className="font-bold text-xs uppercase tracking-tighter truncate max-w-[120px]">
                            {audit.mediaType === 'transcript' ? 'Transcript' : 'Media Scan'}
                          </p>
                          <p className="text-[10px] text-muted-foreground">{format(new Date(audit.createdAt), 'MMM d, h:mm a')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-black text-primary">
                            {Math.round(Object.values(audit.scores || {}).reduce((a: any, b: any) => a + b, 0) / (Object.keys(audit.scores || {}).length || 1) * 10) / 10}
                          </p>
                          <p className="text-[8px] uppercase font-bold text-muted-foreground">Score</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Scorecard Dialog */}
      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              Scorecard: {selectedAudit?.mediaType === 'transcript' ? 'Transcript Matrix' : 'Multimodal Analysis'}
            </DialogTitle>
          </DialogHeader>
          
          {selectedAudit && (
            <div className="mt-6">
              {selectedAudit.mediaType === 'transcript' ? (
                <TranscriptResults result={selectedAudit.fullMatrixResult} />
              ) : (
                <MeetingResults result={{
                  scores: selectedAudit.scores,
                  issues_detected: selectedAudit.issuesDetected,
                  behavioral_insights: selectedAudit.behavioralInsights,
                  summary: selectedAudit.summary,
                  action_items: selectedAudit.actionItems,
                  qaFeedback: selectedAudit.qaAudit
                }} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
