'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCheck } from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";
import { ScoreCards } from "@/components/dashboard/ScoreCards";
import { MeetingMediaOutput } from "@/ai/flows/meeting-media-analysis-flow";

interface MeetingResultsProps {
  result: {
    id: string;
    userId: string;
    qaFeedback?: { comment: string };
    fullMatrixResult: MeetingMediaOutput;
    mediaUrl?: string;
  };
  isQAMode?: boolean;
}

export function MeetingResults({ result, isQAMode = false }: MeetingResultsProps) {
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
           <ScoreCards analysisResult={analysisResult} />
        </div>
      </div>
    </div>
  );
}
