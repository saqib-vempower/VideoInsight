"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, orderBy, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  BarChart3, 
  History, 
  Calendar, 
  ArrowLeft, 
  Target, 
  TrendingUp,
  FileText,
  Download,
  ExternalLink,
  Activity,
  Award
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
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
      collection(firestore, "audits"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user]);

  const { data: audits, isLoading } = useCollection(auditsQuery);

  const calculateTotalSum = (m: any) => {
    if (!m) return 0;
    let sum = 0;
    const categories = [
      'clarityAndArticulation',
      'toneAndEngagement',
      'confidenceAndBodyLanguage',
      'knowledgeAndExpertise',
      'feedbackMechanism',
      'clarificationsAndFollowUps',
      'timing'
    ];
    
    categories.forEach(catKey => {
      const category = m[catKey];
      if (category) {
        Object.entries(category).forEach(([key, value]) => {
          if (key !== 'overallCategory' && typeof value === 'object' && value !== null && 'score' in value) {
            sum += (value as any).score;
          }
        });
      }
    });
    return sum;
  };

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
  
  // Calculate aggregate metrics using the sum of matrix scores
  const totalAudits = allAudits.length;
  const avgSum = totalAudits > 0 
    ? Math.round(allAudits.reduce((acc, curr) => {
        return acc + calculateTotalSum(curr.fullMatrixResult);
      }, 0) / totalAudits * 10) / 10
    : 0;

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-primary shadow-sm hover:scale-[1.02] transition-transform">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Global Avg Score
                <Target className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{avgSum}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Weighted matrix sum average (Max 125)</p>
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
                    <TableHead rowSpan={2} className="text-center border-r font-black text-primary bg-primary/5 min-w-[100px]">
                      <div className="flex flex-col items-center gap-1">
                        <Award className="h-4 w-4" />
                        Total Score
                        <span className="text-[9px] font-normal opacity-70">(Sum of All)</span>
                      </div>
                    </TableHead>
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
                    <TableHead className="border-r">Pronunciation</TableHead>
                    <TableHead className="border-r">Pacing</TableHead>
                    <TableHead className="border-r">Simple Lang</TableHead>
                    <TableHead className="border-r">Connection</TableHead>
                    <TableHead className="border-r">Energy</TableHead>
                    <TableHead className="border-r">Participation</TableHead>
                    <TableHead className="border-r">Interactive</TableHead>
                    <TableHead className="border-r">Appr Tone</TableHead>
                    <TableHead className="border-r">Posture</TableHead>
                    <TableHead className="border-r">Eye Contact</TableHead>
                    <TableHead className="border-r">Gestures</TableHead>
                    <TableHead className="border-r">Understanding</TableHead>
                    <TableHead className="border-r">Explanations</TableHead>
                    <TableHead className="border-r">Queries</TableHead>
                    <TableHead className="border-r">Answering</TableHead>
                    <TableHead className="border-r">Final FB</TableHead>
                    <TableHead className="border-r">Timely FU</TableHead>
                    <TableHead className="border-r">Real-time FB</TableHead>
                    <TableHead className="border-r">Enc. Qs</TableHead>
                    <TableHead className="border-r">Next Steps</TableHead>
                    <TableHead className="border-r">Concise Resp</TableHead>
                    <TableHead className="border-r">Key Points</TableHead>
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
                      const totalSum = calculateTotalSum(m);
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

                          <TableCell className="border-r text-center font-black text-xl text-primary bg-primary/5">
                            {totalSum || "-"}
                          </TableCell>
                          
                          <TableCell className="border-r text-center">
                            <div className="flex items-center justify-center gap-2">
                              {audit.mediaType !== 'transcript' && (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                                    onClick={(e) => { e.stopPropagation(); }}
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-accent-foreground hover:bg-accent/10"
                                    onClick={(e) => { e.stopPropagation(); }}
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
                          
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.pronunciation)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.pacingAndSpeed)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarityAndArticulation?.simpleAndConciseLanguage)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.audienceConnection)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.energyAndEnthusiasm)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.encouragingParticipation)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.interactiveContent)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.toneAndEngagement?.appropriateTone)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.posture)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.eyeContact)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.confidenceAndBodyLanguage?.gestures)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.depthOfUnderstanding)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.clearExplanations)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.properQueryManagement)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.knowledgeAndExpertise?.abilityToAnswerQuestions)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.finalFeedback)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.timelyFollowUp)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.feedbackMechanism?.realTimeFeedback)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.encouragingQuestions)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.providingNextSteps)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.clearAndConciseResponses)}</TableCell>
                          <TableCell className="border-r text-center">{renderMatrixScore(m?.clarificationsAndFollowUps?.revisitKeyPoints)}</TableCell>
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

      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-6 w-6 text-primary" />
                Scorecard: {selectedAudit?.mediaType === 'transcript' ? 'Transcript Matrix' : 'Multimodal Analysis'}
              </div>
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
                  qaFeedback: selectedAudit.qaAudit,
                  fullMatrixResult: selectedAudit.fullMatrixResult
                }} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
