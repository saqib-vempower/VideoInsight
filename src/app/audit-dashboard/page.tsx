
"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  Activity,
  Search,
  Download,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { ScoreChart } from "@/components/dashboard/ScoreChart";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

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

  const recentScores = allAudits.length > 0 ? allAudits[0].scores : {
    clarity: 0,
    productivity: 0,
    participation: 0,
    actionability: 0,
    tone: 0,
    structure: 0
  };

  const renderMatrixScore = (value: any) => {
    if (value === undefined || value === null) return "-";
    if (typeof value === 'object' && 'score' in value) return value.score;
    return value;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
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
            <p className="text-muted-foreground">Comprehensive overview of your professional communication quality and historical performance matrix.</p>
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

        {/* Charts Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Performance Trends
            </CardTitle>
            <CardDescription>Visual breakdown of behavioral scores from your most recently analyzed session.</CardDescription>
          </CardHeader>
          <CardContent>
            {totalAudits > 0 ? (
              <div className="pt-4 h-[350px]">
                <ScoreChart scores={recentScores} />
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground italic">No data available yet. Perform an audit to see analytics.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Matrix Table */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Audit Performance Matrix
            </CardTitle>
            <CardDescription>Detailed breakdown of all audited sessions with quick links to recordings.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="w-full whitespace-nowrap">
              <Table className="border-collapse">
                <TableHeader>
                  <TableRow className="bg-muted/50 font-bold">
                    <TableHead rowSpan={2} className="min-w-[180px] border-r">Audit Info</TableHead>
                    <TableHead rowSpan={2} className="text-center border-r">Media Access</TableHead>
                    <TableHead colSpan={3} className="text-center border-r bg-primary/5">Clarity & Articulation</TableHead>
                    <TableHead colSpan={5} className="text-center border-r bg-accent/5">Tone & Engagement</TableHead>
                    <TableHead colSpan={3} className="text-center border-r bg-emerald-50/50">Confidence & Body Language</TableHead>
                    <TableHead colSpan={4} className="text-center border-r bg-blue-50/50">Knowledge & Expertise</TableHead>
                    <TableHead colSpan={3} className="text-center border-r bg-amber-50/50">Feedback Mechanism</TableHead>
                    <TableHead colSpan={4} className="text-center border-r bg-purple-50/50">Clarifications & Follow-ups</TableHead>
                    <TableHead colSpan={3} className="text-center bg-muted/30">Timing</TableHead>
                  </TableRow>
                  <TableRow className="bg-muted/20 text-[10px] uppercase tracking-tighter">
                    {/* Clarity */}
                    <TableHead className="border-r">Pronunciation</TableHead>
                    <TableHead className="border-r">Pacing</TableHead>
                    <TableHead className="border-r">Simple Lang</TableHead>
                    {/* Tone */}
                    <TableHead className="border-r">Connection</TableHead>
                    <TableHead className="border-r">Energy</TableHead>
                    <TableHead className="border-r">Participation</TableHead>
                    <TableHead className="border-r">Interactive</TableHead>
                    <TableHead className="border-r">Appr Tone</TableHead>
                    {/* Body Language */}
                    <TableHead className="border-r">Posture</TableHead>
                    <TableHead className="border-r">Eye Contact</TableHead>
                    <TableHead className="border-r">Gestures</TableHead>
                    {/* Expertise */}
                    <TableHead className="border-r">Understanding</TableHead>
                    <TableHead className="border-r">Explanations</TableHead>
                    <TableHead className="border-r">Queries</TableHead>
                    <TableHead className="border-r">Answering</TableHead>
                    {/* Feedback */}
                    <TableHead className="border-r">Final FB</TableHead>
                    <TableHead className="border-r">Timely FU</TableHead>
                    <TableHead className="border-r">Real-time FB</TableHead>
                    {/* Clarifications */}
                    <TableHead className="border-r">Enc. Qs</TableHead>
                    <TableHead className="border-r">Next Steps</TableHead>
                    <TableHead className="border-r">Concise Resp</TableHead>
                    <TableHead className="border-r">Key Points</TableHead>
                    {/* Timing */}
                    <TableHead className="border-r">Interaction</TableHead>
                    <TableHead className="border-r">Joining</TableHead>
                    <TableHead>Ending</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allAudits.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={30} className="text-center py-10 text-muted-foreground italic">
                        No audit data available. Start an audit to populate this matrix.
                      </TableCell>
                    </TableRow>
                  ) : (
                    allAudits.map((audit) => {
                      const m = audit.fullMatrixResult;
                      return (
                        <TableRow 
                          key={audit.id} 
                          className="hover:bg-muted/30 cursor-pointer transition-colors"
                          onClick={() => setSelectedAudit(audit)}
                        >
                          <TableCell className="border-r font-medium">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">
                                ID: {audit.id.substring(0, 8)}
                              </span>
                              <span className="text-xs">{format(new Date(audit.createdAt), 'MMM d, yyyy')}</span>
                              <span className="text-[9px] text-primary font-bold uppercase">
                                {audit.mediaType === 'transcript' ? 'Text' : audit.mediaType.toUpperCase()}
                              </span>
                            </div>
                          </TableCell>
                          
                          <TableCell className="border-r text-center">
                            <div className="flex items-center justify-center gap-2">
                              {audit.mediaType !== 'transcript' && (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // Logic to trigger download
                                    }}
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-accent-foreground hover:bg-accent/10"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // Logic to open video
                                    }}
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                              {audit.mediaType === 'transcript' && (
                                <FileText className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </TableCell>
                          
                          {/* Clarity & Articulation */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.pronunciation)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.pacingAndSpeed)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.simpleAndConciseLanguage)}</TableCell>
                          
                          {/* Tone & Engagement */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.audienceConnection)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.energyAndEnthusiasm)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.encouragingParticipation)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.interactiveContent)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.appropriateTone)}</TableCell>

                          {/* Body Language */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.posture)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.eyeContact)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.gestures)}</TableCell>

                          {/* Expertise */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.depthOfUnderstanding)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.clearExplanations)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.properQueryManagement)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.abilityToAnswerQuestions)}</TableCell>

                          {/* Feedback */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.finalFeedback)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.timelyFollowUp)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.realTimeFeedback)}</TableCell>

                          {/* Clarifications */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.encouragingQuestions)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.providingNextSteps)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.clearAndConciseResponses)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.revisitKeyPoints)}</TableCell>

                          {/* Timing */}
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.timing?.timeForInteraction)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.timing?.joiningOnTime)}</TableCell>
                          <TableCell className="text-center">{renderMatrixScore(m?.timing?.endingOnTime)}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      </main>

      {/* Scorecard Dialog */}
      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-6 w-6 text-primary" />
                Scorecard: {selectedAudit?.mediaType === 'transcript' ? 'Transcript Matrix' : 'Multimodal Analysis'}
              </div>
              {selectedAudit?.mediaType !== 'transcript' && (
                <div className="flex items-center gap-2 mr-8">
                   <Button variant="outline" size="sm" className="gap-2">
                     <Download className="h-4 w-4" /> Download Recording
                   </Button>
                </div>
              )}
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
