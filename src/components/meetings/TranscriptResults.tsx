
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, Activity, Mic, MessageSquare, Video, Clock, BookOpen, UserCheck, Target } from "lucide-react";
import { TranscriptAuditOutput } from "@/ai/flows/transcript-audit-flow";

interface AspectScore {
  score: number;
  reason: string;
}

interface TranscriptResultsProps {
  result: TranscriptAuditOutput | any;
}

export function TranscriptResults({ result }: TranscriptResultsProps) {
  const analysisResult = result.fullMatrixResult || result;

  if (!analysisResult || !analysisResult.clarityAndArticulation) {
    return (
      <Card className="text-center p-8">
        <CardHeader>
          <CardTitle>Analysis Incomplete</CardTitle>
        </CardHeader>
        <CardContent>
          <p>The transcript analysis data is invalid or could not be loaded. Please try analyzing again.</p>
        </CardContent>
      </Card>
    );
  }

  // Calculate top 20 score dynamically
  const calculateTop20Score = (m: any) => {
    const allScores: number[] = [];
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
            allScores.push((value as any).score);
          }
        });
      }
    });

    return allScores
      .sort((a, b) => b - a)
      .slice(0, 20)
      .reduce((acc, curr) => acc + curr, 0);
  };

  const top20Score = calculateTop20Score(analysisResult);

  const categories = [
    { title: "Clarity and Articulation", icon: Mic, data: analysisResult.clarityAndArticulation },
    { title: "Tone and Engagement", icon: Activity, data: analysisResult.toneAndEngagement },
    { title: "Confidence and Body Language", icon: Video, data: analysisResult.confidenceAndBodyLanguage },
    { title: "Knowledge and Expertise", icon: BookOpen, data: analysisResult.knowledgeAndExpertise },
    { title: "Feedback Mechanism", icon: MessageSquare, data: analysisResult.feedbackMechanism },
    { title: "Clarifications & Follow-ups", icon: UserCheck, data: analysisResult.clarificationsAndFollowUps },
    { title: "Timing", icon: Clock, data: analysisResult.timing },
  ].filter(c => c.data); 

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Excellent": return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "Good": return "text-blue-600 bg-blue-50 border-blue-200";
      case "Average": return "text-amber-600 bg-amber-50 border-amber-200";
      case "Poor": return "text-red-600 bg-red-50 border-red-200";
      default: return "";
    }
  };
  
  const keyStrengths = typeof analysisResult.summary === 'object' ? analysisResult.summary.keyStrengths : analysisResult.summary;
  const areasOfImprovement = typeof analysisResult.summary === 'object' ? analysisResult.summary.areasOfImprovement : (analysisResult.actionItems?.[0] || 'No specific areas for improvement were noted.');

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card className="bg-primary text-primary-foreground shadow-lg overflow-hidden border-none relative">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Target className="h-32 w-32" />
        </div>
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <h2 className="text-3xl font-headline font-black">Matrix Audit Score</h2>
            <p className="text-primary-foreground/80 text-lg">Detailed presentation intelligence based on top-20 indicators.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-7xl font-black">{top20Score}</span>
            <span className="text-sm font-bold uppercase tracking-widest opacity-80">Top-20 Sum / 100</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {categories.map((cat, i) => (
            <Card key={i} className="shadow-sm border-muted">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary"><cat.icon className="h-5 w-5" /></div>
                    <CardTitle className="text-xl">{cat.title}</CardTitle>
                  </div>
                  {cat.data.overallCategory && <Badge variant="outline" className={`px-3 py-1 font-bold ${getCategoryColor(cat.data.overallCategory)}`}>{cat.data.overallCategory.toUpperCase()}</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(cat.data).map(([key, value]) => {
                    if (key === 'overallCategory') return null;
                    const aspect = value as AspectScore;
                    return (
                      <div key={key} className="p-3 bg-muted/20 rounded-lg border border-muted/50">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="text-sm font-black text-primary">{aspect.score}/5</span>
                        </div>
                        <Progress value={aspect.score * 20} className="h-1 mb-2" />
                        <p className="text-[11px] leading-relaxed text-muted-foreground italic">"{aspect.reason}"</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <Card className="border-emerald-200 bg-emerald-50/30 sticky top-24">
            <CardHeader>
              <CardTitle className="text-emerald-700 flex items-center gap-2"><CheckCircle className="h-5 w-5" />Key Strengths</CardTitle>
            </CardHeader>
            <CardContent><p className="text-sm leading-relaxed text-emerald-900/80 font-medium">{keyStrengths}</p></CardContent>
          </Card>
          <Card className="border-red-200 bg-red-50/30">
            <CardHeader>
              <CardTitle className="text-red-700 flex items-center gap-2"><AlertCircle className="h-5 w-5" />Growth Areas</CardTitle>
            </CardHeader>
            <CardContent><p className="text-sm leading-relaxed text-red-900/80 font-medium">{areasOfImprovement}</p></CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
