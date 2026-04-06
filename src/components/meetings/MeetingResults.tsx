'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, Play, UserCheck } from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";
import { ScoreCards } from "@/components/dashboard/ScoreCards";
import { MeetingMediaOutput } from "@/ai/flows/meeting-media-analysis-flow";

// The top-level result prop now contains the nested matrix.
interface MeetingResultsProps {
  result: {
    id: string;
    userId: string;
    qaFeedback?: { comment: string };
    // CORRECTED: The 7-indicator matrix is now expected in this nested property.
    fullMatrixResult: MeetingMediaOutput; 
  };
  isQAMode?: boolean;
}

export function MeetingResults({ result, isQAMode = false }: MeetingResultsProps) {
  // CORRECTED: The check now looks inside `fullMatrixResult` for the necessary data.
  const analysisResult = result.fullMatrixResult;

  if (!analysisResult || !analysisResult.clarityAndArticulation) {
    return (
      <Card className="text-center p-8">
        <CardTitle>Analysis Incomplete</CardTitle>
        <CardContent>
          <p>The meeting analysis could not be completed or the data is invalid. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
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
                <Button variant="default" size="sm" className="w-full justify-start gap-2 shadow-sm">
                  <Download className="h-4 w-4" />
                  Download Recording
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 border-primary/20">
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
           {/* CORRECTED: The `analysisResult` (the nested object) is passed to ScoreCards. */}
           <ScoreCards analysisResult={analysisResult} />
        </div>
      </div>
    </div>
  );
}
