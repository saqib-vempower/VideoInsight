
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle, 
  Zap, 
  Smile, 
  BrainCircuit, 
  ClipboardCheck, 
  CheckSquare, 
  Timer
} from "lucide-react";
import { MeetingMediaOutput } from "@/ai/flows/meeting-media-analysis-flow";

// Maps category IDs to icons and presentable names
const categoryDetails: any = {
  clarityAndArticulation: { icon: <MessageCircle className="h-5 w-5" />, name: "Clarity & Articulation" },
  toneAndEngagement: { icon: <Zap className="h-5 w-5" />, name: "Tone & Engagement" },
  confidenceAndBodyLanguage: { icon: <Smile className="h-5 w-5" />, name: "Confidence" },
  knowledgeAndExpertise: { icon: <BrainCircuit className="h-5 w-5" />, name: "Expertise" },
  feedbackMechanism: { icon: <ClipboardCheck className="h-5 w-5" />, name: "Feedback" },
  clarificationsAndFollowUps: { icon: <CheckSquare className="h-5 w-5" />, name: "Follow-Ups" },
  timing: { icon: <Timer className="h-5 w-5" />, name: "Timing" },
};

// Helper to get the color for the overall category badge
const getBadgeVariant = (category: string) => {
  switch (category) {
    case "Excellent":
      return "success";
    case "Good":
      return "default";
    case "Average":
      return "secondary";
    case "Poor":
      return "destructive";
    default:
      return "outline";
  }
};

export function ScoreCards({ analysisResult }: { analysisResult: MeetingMediaOutput }) {
  if (!analysisResult) return null;

  // Destructure categories
  const categories = analysisResult;
  const rawSummary = analysisResult.summary || (analysisResult as any).finalSummary || {};
  
  const displaySummary = {
    keyStrengths: rawSummary.keyStrengths || "No key strengths available for this analysis.",
    areasOfImprovement: rawSummary.areasOfImprovement || "No specific improvement areas identified."
  };

  /**
   * Calculates the overall score based on Top-20 performance indicators.
   */
  const calculateTop20Score = (m: any) => {
    const allScores: number[] = [];
    const cats = [
      'clarityAndArticulation',
      'toneAndEngagement',
      'confidenceAndBodyLanguage',
      'knowledgeAndExpertise',
      'feedbackMechanism',
      'clarificationsAndFollowUps',
      'timing'
    ];
    
    cats.forEach(catKey => {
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

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500 shadow-md border-primary/10">
        <CardHeader>
          <CardTitle className="text-xl font-headline">Overall Performance Insights</CardTitle>
          <CardDescription className="font-bold text-primary">Cumulative Top-20 Score: {top20Score} / 100</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
            <h4 className="font-bold text-emerald-700 text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Key Strengths
            </h4>
            <p className="text-sm text-emerald-900/80 italic">"{displaySummary.keyStrengths}"</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
            <h4 className="font-bold text-amber-700 text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500"></span>
              Growth Opportunities
            </h4>
            <p className="text-sm text-amber-900/80 italic">"{displaySummary.areasOfImprovement}"</p>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Matrix Accordion */}
      <Accordion type="single" collapsible className="w-full space-y-2">
        {Object.entries(categoryDetails).map(([key, details]: [string, any]) => {
          const categoryData = (categories as any)[key];
          if (!categoryData) return null;

          const { overallCategory, ...aspects } = categoryData;

          return (
            <AccordionItem value={key} key={key} className="border rounded-lg bg-card shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
              <AccordionTrigger className="px-4 py-3 text-base font-medium hover:no-underline [&[data-state=open]]:border-b">
                <div className="flex items-center gap-3">
                  <div className="text-primary">{details.icon}</div>
                  <span className="font-headline">{details.name}</span>
                </div>
                <div className="mr-4">
                  <Badge variant={getBadgeVariant(overallCategory)} className="font-bold">{overallCategory?.toUpperCase() || 'N/A'}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pt-4 pb-4 bg-muted/10">
                <ul className="space-y-4">
                  {Object.entries(aspects).map(([aspectKey, aspectValue]: [string, any]) => (
                    <li key={aspectKey} className="flex flex-col gap-1 border-b border-muted last:border-0 pb-3 last:pb-0">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">{aspectKey.replace(/([A-Z])/g, ' $1')}</p>
                        <Badge variant="outline" className="bg-background font-bold text-primary border-primary/20">{aspectValue.score || 0}/5</Badge>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed italic">"{aspectValue.reason || 'No justification provided.'}"</p>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
