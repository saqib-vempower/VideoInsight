
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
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

// Helper to safely convert Firestore values to a valid Date object
const toDate = (val: any): Date | null => {
  if (!val) return null;
  // Handle Firestore Timestamp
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

  // Fetch all audits from Firestore
  const auditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "audits"),
      orderBy("createdAt", "desc"),
      limit(100)
    );
  }, [firestore, user]);

  const { data: dbAudits, isLoading: isDbLoading, error: dbError } = useCollection(auditsQuery);

  useEffect(() => {
    // Load local audits for immediate session feedback fallback
    const saved = localStorage.getItem('session_audits');
    if (saved) {
      setLocalAudits(JSON.parse(saved));
    }
  }, []);

  /**
   * Calculates the Total Score based on the top 20 scoring aspects (Out of 100).
   */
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

    // Sort descending and take top 20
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

  // Combine Firestore and Local audits, removing duplicates by ID
  const combinedAudits = [...(dbAudits || [])];
  const dbIds = new Set(combinedAudits.map(a => a.id));
  
  localAudits.forEach(la => {
    if (!dbIds.has(la.id)) {
      combinedAudits.push(la);
    }
  });

  // Sort combined by date safely
  const allAudits = combinedAudits.sort((a, b) => {
    const dateA = toDate(a.createdAt)?.getTime() || 0;
    const dateB = toDate(b.createdAt)?.getTime() || 0;
    return dateB - dateA;
  });

  const handleDownloadCSV = () => {
    if (!date?.from || !date?.to) return;

    const filtered = allAudits.filter(audit => {
      const auditDate = toDate(audit.createdAt);
      if (!auditDate) return false;
      return isWithinInterval(auditDate, { 
        start: startOfDay(date.from!), 
        end: endOfDay(date.to!) 
      });
    });

    if (filtered.length === 0) {
      alert("No audits found for the selected date range.");
      return;
    }

    // CSV Headers
    const headers = [
      "Date", "ID", "Media Type", "Total Score",
      "Clarity: Pronunciation", "Clarity: Pacing", "Clarity: Simple Language",
      "Tone: Connection", "Tone: Energy", "Tone: Participation", "Tone: Interactive", "Tone: Appr Tone",
      "Confidence: Posture", "Confidence: Eye Contact", "Confidence: Gestures",
      "Expertise: Understanding", "Expertise: Explanations", "Expertise: Queries", "Expertise: Answering",
      "Feedback: Final FB", "Feedback: Timely FU", "Feedback: Real-time FB",
      "FollowUps: Enc Qs", "FollowUps: Next Steps", "FollowUps: Concise Resp", "FollowUps: Key Points",
      "Timing: Interaction", "Timing: Joining", "Timing: Ending"
    ];

    const rows = filtered.map(audit => {
      const m = audit.fullMatrixResult;
      const totalScore = calculateTotalSum(m);
      const auditDate = toDate(audit.createdAt);
      
      return [
        auditDate ? format(auditDate, 'yyyy-MM-dd HH:mm:ss') : 'N/A',
        audit.id,
        audit.mediaType,
        totalScore,
        m?.clarityAndArticulation?.pronunciation?.score || 0,
        m?.clarityAndArticulation?.pacingAndSpeed?.score || 0,
        m?.clarityAndArticulation?.simpleAndConciseLanguage?.score || 0,
        m?.toneAndEngagement?.audienceConnection?.score || 0,
        m?.toneAndEngagement?.energyAndEnthusiasm?.score || 0,
        m?.toneAndEngagement?.encouragingParticipation?.score || 0,
        m?.toneAndEngagement?.interactiveContent?.score || 0,
        m?.toneAndEngagement?.appropriateTone?.score || 0,
        m?.confidenceAndBodyLanguage?.posture?.score || 0,
        m?.confidenceAndBodyLanguage?.eyeContact?.score || 0,
        m?.confidenceAndBodyLanguage?.gestures?.score || 0,
        m?.knowledgeAndExpertise?.depthOfUnderstanding?.score || 0,
        m?.knowledgeAndExpertise?.clearExplanations?.score || 0,
        m?.knowledgeAndExpertise?.properQueryManagement?.score || 0,
        m?.knowledgeAndExpertise?.abilityToAnswerQuestions?.score || 0,
        m?.feedbackMechanism?.finalFeedback?.score || 0,
        m?.feedbackMechanism?.timelyFollowUp?.score || 0,
        m?.feedbackMechanism?.realTimeFeedback?.score || 0,
        m?.clarificationsAndFollowUps?.encouragingQuestions?.score || 0,
        m?.clarificationsAndFollowUps?.providingNextSteps?.score || 0,
        m?.clarificationsAndFollowUps?.clearAndConciseResponses?.score || 0,
        m?.clarificationsAndFollowUps?.revisitKeyPoints?.score || 0,
        m?.timing?.timeForInteraction?.score || 0,
        m?.timing?.joiningOnTime?.score || 0,
        m?.timing?.endingOnTime?.score || 0
      ];
    });

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `video_insight_matrix_${format(date.from, 'yyyyMMdd')}_${format(date.to, 'yyyyMMdd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsDownloadOpen(false);
  };

  const setPreset = (days: number) => {
    const to = new Date();
    const from = subDays(to, days);
    setDate({ from, to });
  };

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
                Audit Analytics Matrix
              </h1>
            </div>
            <p className="text-muted-foreground">Historical behavioral matrix analysis from all recorded audits.</p>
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
            <Button 
              variant="default" 
              size="sm" 
              className="gap-2 bg-primary hover:bg-primary/90 shadow-lg" 
              onClick={() => setIsDownloadOpen(true)}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Download Matrix
            </Button>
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
                Avg Matrix Score
                <Target className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{avgSum}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Average cumulative intelligence score</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 shadow-sm bg-emerald-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
                Total Matrix Records
                <BarChart3 className="h-4 w-4 text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-emerald-600">{totalAudits}</div>
              <p className="text-[10px] font-medium text-muted-foreground mt-1">Total recorded sessions in matrix</p>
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
              <p className="text-[10px] font-medium text-muted-foreground mt-2 uppercase tracking-tighter">Most recent matrix update</p>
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
                      Engagement Heatmap
                    </CardTitle>
                    <CardDescription>Visualizing performance density across core behavioral categories.</CardDescription>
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
                <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-dashed flex items-center gap-4">
                  <Activity className="h-8 w-8 text-primary opacity-40 shrink-0" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Higher intensity blocks indicate exceptional performance in that behavioral category. 
                    Monitor these "hot spots" to ensure consistent communication quality across all media types.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/10 shadow-md overflow-hidden">
               <CardHeader className="pb-0 bg-primary/5">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                  <Zap className="h-4 w-4" />
                  Behavioral Balance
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
              <p className="text-lg font-medium">No audits recorded yet.</p>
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
                Performance Scorecard Matrix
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
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline flex items-center justify-between">
              Detailed Performance Scorecard
            </DialogTitle>
          </DialogHeader>
          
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

      <Dialog open={isDownloadOpen} onOpenChange={setIsDownloadOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-4">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl font-headline">Export Intelligence Matrix</DialogTitle>
            <DialogDescription>
              Generate a high-fidelity CSV report containing every behavioral indicator for your records.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Clock className="h-3 w-3" /> Quick Presets
              </Label>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" size="sm" onClick={() => setPreset(0)} className="text-xs">Today</Button>
                <Button variant="outline" size="sm" onClick={() => setPreset(7)} className="text-xs">Last 7 Days</Button>
                <Button variant="outline" size="sm" onClick={() => setPreset(30)} className="text-xs">Last 30 Days</Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <CalendarDays className="h-3 w-3" /> Custom Range
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal h-12 border-primary/20",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarDays className="mr-2 h-4 w-4 text-primary" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "MMM dd, yyyy")} - {format(date.to, "MMM dd, yyyy")}
                        </>
                      ) : (
                        format(date.from, "MMM dd, yyyy")
                      )
                    ) : (
                      <span>Select date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsDownloadOpen(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleDownloadCSV} disabled={!date?.from || !date?.to} className="flex-1 bg-primary hover:bg-primary/90">
              <Download className="mr-2 h-4 w-4" />
              Generate CSV
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
