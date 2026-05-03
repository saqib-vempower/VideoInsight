
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { 
  Loader2, 
  BarChart3, 
  Calendar as CalendarIcon, 
  ArrowLeft, 
  Target, 
  FileText,
  Download,
  Award,
  LineChart,
  Trash2,
  Database,
  Info,
  CalendarDays,
  FileSpreadsheet,
  Clock,
  Activity,
  Zap,
  Flame
} from "lucide-react";
import { format, isValid, isWithinInterval, startOfDay, endOfDay, subDays } from "date-fns";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import { Separator } from "@/components/ui/separator";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from "recharts";

const toDate = (val: any): Date | null => {
  if (!val) return null;
  if (typeof val === 'object' && val.seconds !== undefined) {
    return new Date(val.seconds * 1000);
  }
  const d = new Date(val);
  return isValid(d) ? d : null;
};

const matrixCategories = [
  { key: 'clarityAndArticulation', label: 'Clarity' },
  { key: 'toneAndEngagement', label: 'Engagement' },
  { key: 'confidenceAndBodyLanguage', label: 'Confidence' },
  { key: 'knowledgeAndExpertise', label: 'Expertise' },
  { key: 'feedbackMechanism', label: 'Feedback' },
  { key: 'clarificationsAndFollowUps', label: 'Follow-ups' },
  { key: 'timing', label: 'Timing' }
];

export default function AuditDashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);
  const [localAudits, setLocalAudits] = useState<any[]>([]);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  const auditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "audits"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(100)
    );
  }, [firestore, user]);

  const { data: dbAudits, isLoading: isDbLoading, error: dbError } = useCollection(auditsQuery);

  useEffect(() => {
    const saved = localStorage.getItem('session_audits');
    if (saved) {
      try {
        setLocalAudits(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse local audits", e);
      }
    }
  }, []);

  const calculateTotalSum = (m: any) => {
    if (!m) return 0;
    const allScores: number[] = [];
    
    matrixCategories.forEach(cat => {
      const category = m[cat.key];
      if (category) {
        Object.entries(category).forEach(([key, value]) => {
          if (key !== 'overallCategory' && typeof value === 'object' && value !== null && 'score' in value) {
            allScores.push((value as any).score);
          }
        });
      }
    });

    const top20Sum = allScores
      .sort((a, b) => b - a)
      .slice(0, 20)
      .reduce((acc, curr) => acc + curr, 0);

    return top20Sum;
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your local session history? This will not delete data synced to the cloud.")) {
      localStorage.removeItem('session_audits');
      setLocalAudits([]);
    }
  };

  const combinedAudits = [...(dbAudits || [])];
  const dbIds = new Set(combinedAudits.map(a => a.id));
  
  localAudits.forEach(la => {
    if (!dbIds.has(la.id)) {
      combinedAudits.push(la);
    }
  });

  const allAudits = combinedAudits.sort((a, b) => {
    const dateA = toDate(a.createdAt)?.getTime() || 0;
    const dateB = toDate(b.createdAt)?.getTime() || 0;
    return dateB - dateA;
  });

  const getHeatmapAverages = () => {
    if (allAudits.length === 0) return matrixCategories.map(c => ({ ...c, avg: 0 }));

    return matrixCategories.map(cat => {
      let total = 0;
      let count = 0;

      allAudits.forEach(audit => {
        const m = audit.fullMatrixResult;
        const categoryData = m?.[cat.key];
        if (categoryData) {
          Object.entries(categoryData).forEach(([key, val]: [string, any]) => {
            if (key !== 'overallCategory' && val?.score !== undefined) {
              total += val.score;
              count++;
            }
          });
        }
      });

      return {
        ...cat,
        avg: count > 0 ? (total / count) : 0
      };
    });
  };

  const heatmapData = getHeatmapAverages();

  const getHeatColor = (score: number) => {
    if (score >= 4.5) return "bg-emerald-600 text-white border-emerald-700";
    if (score >= 3.8) return "bg-emerald-400 text-emerald-950 border-emerald-500";
    if (score >= 3.0) return "bg-amber-300 text-amber-950 border-amber-400";
    if (score >= 2.0) return "bg-orange-400 text-orange-950 border-orange-500";
    return "bg-red-500 text-white border-red-600";
  };

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const totalAudits = allAudits.length;
  const avgSum = totalAudits > 0 
    ? Math.round(allAudits.reduce((acc, curr) => acc + calculateTotalSum(curr.fullMatrixResult), 0) / totalAudits * 10) / 10
    : 0;

  const renderMatrixScore = (value: any) => {
    if (value === undefined || value === null) return "-";
    if (typeof value === 'object' && 'score' in value) return value.score;
    return value;
  };

  const lastActivityDate = toDate(allAudits[0]?.createdAt);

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
                Your Audit Matrix
              </h1>
            </div>
            <p className="text-muted-foreground">Personal behavioral matrix analysis from your recorded audits.</p>
          </div>
          <div className="flex items-center gap-3">
             {dbAudits && dbAudits.length > 0 ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                <Database className="h-3 w-3" />
                CLOUD SYNC ACTIVE
              </div>
            ) : (
               <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted text-muted-foreground rounded-full text-xs font-bold border">
                <Info className="h-3 w-3" />
                LOCAL SESSION
              </div>
            )}
            <Button variant="outline" size="sm" className="gap-2 border-destructive/20 text-destructive hover:bg-destructive/5" onClick={clearHistory}>
              <Trash2 className="h-4 w-4" />
              Clear Local
            </Button>
          </div>
        </header>

        {dbError && (
          <Alert variant="destructive">
            <Target className="h-4 w-4" />
            <AlertTitle>Cloud Connection Alert</AlertTitle>
            <AlertDescription>
              We are showing local session data. Cloud audits will sync once connection is stable.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-primary shadow-sm bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Your Avg Score
                <Target className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{avgSum}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Your average cumulative score</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 shadow-sm bg-emerald-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Your Matrix Records
                <BarChart3 className="h-4 w-4 text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-emerald-600">{totalAudits}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Total personal audits in matrix</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-sm bg-amber-50/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Last Activity
                <CalendarIcon className="h-4 w-4 text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold pt-1">
                {lastActivityDate ? format(lastActivityDate, 'MMM d, yyyy') : 'N/A'}
              </div>
              <p className="text-[10px] font-medium text-muted-foreground mt-2 uppercase tracking-tighter">Your last update</p>
            </CardContent>
          </Card>
        </div>

        {allAudits.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-primary/10 shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Flame className="h-5 w-5 text-orange-500" />
                      Your Engagement Heatmap
                    </CardTitle>
                    <CardDescription>Visualizing your performance density across categories.</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(v => (
                      <div key={v} className={cn("h-3 w-3 rounded-sm border", getHeatColor(v))} />
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {heatmapData.map((data) => (
                    <div 
                      key={data.key} 
                      className={cn(
                        "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all hover:scale-105 group",
                        getHeatColor(data.avg)
                      )}
                    >
                      <span className="text-[9px] font-black uppercase tracking-tighter opacity-70 group-hover:opacity-100">{data.label}</span>
                      <span className="text-xl font-black">{data.avg.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/10 shadow-md overflow-hidden">
               <CardHeader className="pb-0 bg-primary/5">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                  <Zap className="h-4 w-4" />
                  Your Behavioral Balance
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={heatmapData}>
                    <PolarGrid stroke="hsl(var(--muted-foreground))" strokeOpacity={0.1} />
                    <PolarAngleAxis 
                      dataKey="label" 
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10, fontWeight: 700 }} 
                    />
                    <PolarRadiusAxis domain={[0, 5]} axisLine={false} tick={false} />
                    <Radar
                      name="Averages"
                      dataKey="avg"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {allAudits.length === 0 && !isDbLoading ? (
          <Card className="p-20 text-center border-dashed">
            <div className="flex flex-col items-center gap-4 text-muted-foreground">
              <FileText className="h-12 w-12 opacity-20" />
              <p className="text-lg font-medium">No personal audits recorded yet.</p>
              <Link href="/dashboard">
                <Button variant="outline">Perform your first audit</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden border-primary/20 shadow-md">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Your Performance Scorecard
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
                      const auditDate = toDate(audit.createdAt);
                      return (
                        <TableRow 
                          key={audit.id} 
                          className="hover:bg-muted/30 cursor-pointer transition-colors"
                          onClick={() => setSelectedAudit(audit)}
                        >
                          <TableCell className="border-r font-medium">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">
                                ID: {audit.id?.substring(0, 12) || 'NEW'}
                              </span>
                              <span className="text-xs">{auditDate ? format(auditDate, 'MMM d, yyyy') : 'Recently'}</span>
                              <span className="text-[9px] text-primary font-bold uppercase">
                                {audit.mediaType?.toUpperCase()}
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
        )}
      </main>

      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          {selectedAudit && (
            <div className="mt-6">
              {selectedAudit.mediaType === 'transcript' ? (
                <TranscriptResults result={selectedAudit} />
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
