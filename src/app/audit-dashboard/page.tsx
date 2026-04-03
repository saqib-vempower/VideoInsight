
"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser } from "@/firebase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  BarChart3, 
  History, 
  Calendar, 
  ArrowLeft, 
  Target, 
  FileText,
  Download,
  Award,
  LineChart
} from "lucide-react";
import { format, subDays } from "date-fns";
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

// --- MOCK DATA FOR ZERO-INFRASTRUCTURE DEMO ---
const MOCK_AUDITS = [
  {
    id: "audit-101",
    userId: "demo-user",
    mediaType: "video",
    createdAt: subDays(new Date(), 1).toISOString(),
    fullMatrixResult: {
      clarityAndArticulation: { pronunciation: { score: 5, reason: "Clear" }, pacingAndSpeed: { score: 4, reason: "Good" }, simpleAndConciseLanguage: { score: 5, reason: "Excellent" }, overallCategory: "Excellent" },
      toneAndEngagement: { audienceConnection: { score: 4, reason: "Strong" }, energyAndEnthusiasm: { score: 5, reason: "High" }, encouragingParticipation: { score: 4, reason: "Good" }, interactiveContent: { score: 5, reason: "Very interactive" }, appropriateTone: { score: 5, reason: "Professional" }, overallCategory: "Excellent" },
      confidenceAndBodyLanguage: { posture: { score: 5, reason: "Upright" }, eyeContact: { score: 4, reason: "Direct" }, gestures: { score: 5, reason: "Natural" }, overallCategory: "Excellent" },
      knowledgeAndExpertise: { depthOfUnderstanding: { score: 4, reason: "Deep" }, clearExplanations: { score: 5, reason: "Clear" }, properQueryManagement: { score: 4, reason: "Efficient" }, abilityToAnswerQuestions: { score: 5, reason: "Strong" }, overallCategory: "Excellent" },
      feedbackMechanism: { finalFeedback: { score: 4, reason: "Provided" }, timelyFollowUp: { score: 5, reason: "Promised" }, realTimeFeedback: { score: 4, reason: "Checked" }, overallCategory: "Good" },
      clarificationsAndFollowUps: { encouragingQuestions: { score: 5, reason: "Welcoming" }, providingNextSteps: { score: 4, reason: "Clear" }, clearAndConciseResponses: { score: 5, reason: "On point" }, revisitKeyPoints: { score: 4, reason: "Summarized" }, overallCategory: "Excellent" },
      timing: { timeForInteraction: { score: 5, reason: "Ample" }, joiningOnTime: { score: 5, reason: "Early" }, endingOnTime: { score: 4, reason: "Precise" }, overallCategory: "Excellent" },
      totalOverallScore: 116
    }
  },
  {
    id: "audit-102",
    userId: "demo-user",
    mediaType: "audio",
    createdAt: subDays(new Date(), 2).toISOString(),
    fullMatrixResult: {
      clarityAndArticulation: { pronunciation: { score: 4, reason: "Clear" }, pacingAndSpeed: { score: 3, reason: "A bit fast" }, simpleAndConciseLanguage: { score: 4, reason: "Good" }, overallCategory: "Good" },
      toneAndEngagement: { audienceConnection: { score: 3, reason: "Average" }, energyAndEnthusiasm: { score: 4, reason: "Good" }, encouragingParticipation: { score: 3, reason: "Average" }, interactiveContent: { score: 3, reason: "Average" }, appropriateTone: { score: 5, reason: "Professional" }, overallCategory: "Average" },
      confidenceAndBodyLanguage: { posture: { score: 3, reason: "N/A" }, eyeContact: { score: 3, reason: "N/A" }, gestures: { score: 3, reason: "N/A" }, overallCategory: "Average" },
      knowledgeAndExpertise: { depthOfUnderstanding: { score: 5, reason: "Deep" }, clearExplanations: { score: 4, reason: "Clear" }, properQueryManagement: { score: 5, reason: "Expert" }, abilityToAnswerQuestions: { score: 5, reason: "Strong" }, overallCategory: "Excellent" },
      feedbackMechanism: { finalFeedback: { score: 3, reason: "Minimal" }, timelyFollowUp: { score: 4, reason: "Good" }, realTimeFeedback: { score: 3, reason: "Standard" }, overallCategory: "Average" },
      clarificationsAndFollowUps: { encouragingQuestions: { score: 4, reason: "Good" }, providingNextSteps: { score: 5, reason: "Excellent" }, clearAndConciseResponses: { score: 4, reason: "Good" }, revisitKeyPoints: { score: 5, reason: "Strong recap" }, overallCategory: "Excellent" },
      timing: { timeForInteraction: { score: 4, reason: "Good" }, joiningOnTime: { score: 5, reason: "On time" }, endingOnTime: { score: 5, reason: "On time" }, overallCategory: "Excellent" },
      totalOverallScore: 102
    }
  },
  {
    id: "audit-103",
    userId: "demo-user",
    mediaType: "transcript",
    createdAt: subDays(new Date(), 3).toISOString(),
    fullMatrixResult: {
      clarityAndArticulation: { pronunciation: { score: 4, reason: "Clear text" }, pacingAndSpeed: { score: 4, reason: "Logical flow" }, simpleAndConciseLanguage: { score: 5, reason: "Very concise" }, overallCategory: "Excellent" },
      toneAndEngagement: { audienceConnection: { score: 4, reason: "Good" }, energyAndEnthusiasm: { score: 3, reason: "Neutral" }, encouragingParticipation: { score: 5, reason: "Excellent" }, interactiveContent: { score: 4, reason: "Good" }, appropriateTone: { score: 5, reason: "Professional" }, overallCategory: "Excellent" },
      confidenceAndBodyLanguage: { posture: { score: 3, reason: "N/A" }, eyeContact: { score: 3, reason: "N/A" }, gestures: { score: 3, reason: "N/A" }, overallCategory: "Average" },
      knowledgeAndExpertise: { depthOfUnderstanding: { score: 5, reason: "Expert" }, clearExplanations: { score: 5, reason: "Expert" }, properQueryManagement: { score: 4, reason: "Good" }, abilityToAnswerQuestions: { score: 4, reason: "Good" }, overallCategory: "Excellent" },
      feedbackMechanism: { finalFeedback: { score: 4, reason: "Good" }, timelyFollowUp: { score: 4, reason: "Good" }, realTimeFeedback: { score: 4, reason: "Good" }, overallCategory: "Good" },
      clarificationsAndFollowUps: { encouragingQuestions: { score: 5, reason: "Strong" }, providingNextSteps: { score: 5, reason: "Strong" }, clearAndConciseResponses: { score: 4, reason: "Good" }, revisitKeyPoints: { score: 5, reason: "Strong" }, overallCategory: "Excellent" },
      timing: { timeForInteraction: { score: 5, reason: "Ample" }, joiningOnTime: { score: 3, reason: "N/A" }, endingOnTime: { score: 3, reason: "N/A" }, overallCategory: "Average" },
      totalOverallScore: 107
    }
  }
];

export default function AuditDashboardPage() {
  const { user, isUserLoading } = useUser();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);

  // No Firestore fetching in demo mode
  const isLoading = false;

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

  const allAudits = MOCK_AUDITS;
  const totalAudits = allAudits.length;
  const avgSum = totalAudits > 0 
    ? Math.round(allAudits.reduce((acc, curr) => acc + calculateTotalSum(curr.fullMatrixResult), 0) / totalAudits * 10) / 10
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
              <h1 className="text-3xl font-headline font-black text-primary flex items-center gap-2">
                <LineChart className="h-8 w-8" />
                Audit Analytics Matrix
              </h1>
            </div>
            <p className="text-muted-foreground">Historical behavioral matrix analysis (Demo Mode - No connection required).</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-primary shadow-sm bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Avg Matrix Sum
                <Target className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{avgSum}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Average cumulative score (Max 125)</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 shadow-sm bg-emerald-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Total Audits
                <BarChart3 className="h-4 w-4 text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-emerald-600">{totalAudits}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Total demo sessions</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-sm bg-amber-50/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Last Activity
                <Calendar className="h-4 w-4 text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold pt-1">
                {allAudits[0]?.createdAt ? format(new Date(allAudits[0].createdAt), 'MMM d, yyyy') : 'N/A'}
              </div>
              <p className="text-[10px] font-medium text-muted-foreground mt-2 uppercase tracking-tighter">Most recent analysis</p>
            </CardContent>
          </Card>
        </div>

        <Card className="overflow-hidden border-primary/20 shadow-md">
          <CardHeader className="bg-muted/30">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Audit Performance Matrix
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="w-full whitespace-nowrap">
              <Table className="border-collapse">
                <TableHeader>
                  <TableRow className="bg-muted/50 font-bold">
                    <TableHead rowSpan={2} className="min-w-[180px] border-r">Audit Info</TableHead>
                    <TableHead rowSpan={2} className="text-center border-r font-black text-primary bg-primary/10 min-w-[100px]">
                      <div className="flex flex-col items-center gap-1">
                        <Award className="h-4 w-4" />
                        Total Score
                        <span className="text-[9px] font-normal opacity-70">(Sum/125)</span>
                      </div>
                    </TableHead>
                    <TableHead rowSpan={2} className="text-center border-r">Media</TableHead>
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
                  {allAudits.map((audit) => {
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
                              ID: {audit.id}
                            </span>
                            <span className="text-xs">{format(new Date(audit.createdAt), 'MMM d, yyyy')}</span>
                            <span className="text-[9px] text-primary font-bold uppercase">
                              {audit.mediaType.toUpperCase()}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="border-r text-center font-black text-2xl text-primary bg-primary/10">
                          {totalSum}
                        </TableCell>
                        
                        <TableCell className="border-r text-center">
                          <div className="flex items-center justify-center gap-2">
                             {audit.mediaType === 'transcript' ? <FileText className="h-4 w-4 text-muted-foreground" /> : <Download className="h-4 w-4 text-primary" />}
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
                  })}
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
              Detailed Performance Scorecard
            </DialogTitle>
          </DialogHeader>
          
          {selectedAudit && (
            <div className="mt-6">
              {selectedAudit.mediaType === 'transcript' ? (
                <TranscriptResults result={selectedAudit.fullMatrixResult} />
              ) : (
                <MeetingResults result={selectedAudit} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
