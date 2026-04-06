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
  const { summary, totalOverallScore, ...categories } = analysisResult;

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        <CardHeader>
          <CardTitle className="text-xl">Overall Summary</CardTitle>
          <CardDescription>Total Score: {totalOverallScore}/100</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-emerald-500">Key Strengths</h4>
            <p className="text-sm text-muted-foreground">{summary.keyStrengths}</p>
          </div>
          <div>
            <h4 className="font-semibold text-amber-500">Areas for Improvement</h4>
            <p className="text-sm text-muted-foreground">{summary.areasOfImprovement}</p>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Matrix Accordion */}
      <Accordion type="single" collapsible className="w-full space-y-2">
        {Object.entries(categories).map(([key, value]) => {
          const details = categoryDetails[key];
          if (!details) return null;

          const { overallCategory, ...aspects } = value as any;

          return (
            <AccordionItem value={key} key={key} className="border rounded-lg bg-background/50 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <AccordionTrigger className="px-4 py-3 text-base font-medium hover:no-underline">
                <div className="flex items-center gap-3">
                  {details.icon}
                  <span>{details.name}</span>
                </div>
                <Badge variant={getBadgeVariant(overallCategory)}>{overallCategory}</Badge>
              </AccordionTrigger>
              <AccordionContent className="px-4 pt-2 pb-4 border-t">
                <ul className="space-y-3 mt-3">
                  {Object.entries(aspects).map(([aspectKey, aspectValue]: [string, any]) => (
                    <li key={aspectKey} className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium capitalize">{aspectKey.replace(/([A-Z])/g, ' $1')}</p>
                        <p className="text-xs text-muted-foreground italic">{aspectValue.reason}</p>
                      </div>
                      <Badge variant="outline" className="ml-4">{aspectValue.score}/5</Badge>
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
