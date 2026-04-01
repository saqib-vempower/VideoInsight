"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, 
  AlertCircle, 
  Target, 
  Activity, 
  Download, 
  ExternalLink, 
  Play,
  UserCheck
} from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";
import { TranscriptResults } from "./TranscriptResults";

interface MeetingResultsProps {
  result: any;
  isQAMode?: boolean;
}

export function MeetingResults({ result, isQAMode = false }: MeetingResultsProps) {
  // If result is in the 7-indicator matrix format, use TranscriptResults for display
  if (result.clarityAndArticulation || result.type === 'matrix') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
             <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-headline flex items-center gap-2 text-primary">
                    <Play className="h-4 w-4" />
                    Recording Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  <Button variant="default" size="sm" className="w-full justify-start gap-2 shadow-sm" onClick={() => {}}>
                    <Download className="h-4 w-4" />
                    Download Recording
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 border-primary/20" onClick={() => {}}>
                    <ExternalLink className="h-4 w-4" />
                    View Audit Video
                  </Button>
                </CardContent>
              </Card>

              {isQAMode && result.id && result.userId && (
                <FeedbackForm 
                  auditId={result.id} 
                  userId={result.userId} 
                  type="meeting" 
                  existingFeedback={result.qaFeedback} 
                />
              )}

              {!isQAMode && result.qaFeedback && (
                <Card className="border-emerald-200 bg-emerald-50/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-headline flex items-center gap-2 text-emerald-700">
                      <UserCheck className="h-4 w-4" />
                      QA Feedback
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs italic text-muted-foreground">"{result.qaFeedback.comment}"</p>
                  </CardContent>
                </Card>
              )}
          </div>
          <div className="lg:col-span-3">
             <TranscriptResults result={result.fullMatrixResult || result} />
          </div>
        </div>
      </div>
    );
  }

  // Legacy fallback for simple scores
  const overallScore = Math.round(
    Object.values(result.scores || {}).reduce((a: any, b: any) => a + b, 0) / 5 * 10
  ) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-6">
        <Card className="bg-primary text-primary-foreground shadow-lg border-none overflow-hidden relative">
          <CardHeader>
            <CardTitle className="font-headline tracking-tight">Productivity Index</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-6">
            <div className="text-7xl font-black mb-2">{overallScore}</div>
            <div className="text-sm font-medium uppercase tracking-widest opacity-80">Score / 10.0</div>
          </CardContent>
        </Card>

        {isQAMode && result.id && result.userId && (
          <FeedbackForm 
            auditId={result.id} 
            userId={result.userId} 
            type="meeting" 
            existingFeedback={result.qaFeedback} 
          />
        )}
      </div>

      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-sm border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Target className="h-5 w-5" />
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed text-base">{result.summary}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}