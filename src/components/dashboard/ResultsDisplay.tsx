"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreCards } from "./ScoreCards";
import { ScoreChart } from "./ScoreChart";
import { Lightbulb, Info, FileText, CheckCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface Result {
  scores: {
    clarity: number;
    professionalism: number;
    grammar: number;
    tone: number;
    conciseness: number;
    structure: number;
  };
  issues_detected: string[];
  suggestions: string[];
  improved_email: string;
}

export function ResultsDisplay({ result }: { result: Result }) {
  const overallScore = Math.round(
    Object.values(result.scores).reduce((a, b) => a + b, 0) / 6 * 10
  ) / 10;

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-headline">Overall Communication Score</CardTitle>
              <div className="h-16 w-16 rounded-full border-4 border-primary flex items-center justify-center bg-card shadow-sm">
                <span className="text-2xl font-bold text-primary">{overallScore}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Based on your professional business communication metrics.
              </p>
            </CardContent>
          </Card>

          <ScoreCards scores={result.scores} />
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Score Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreChart scores={result.scores} />
            </CardContent>
          </Card>
        </div>

        <div className="flex-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.issues_detected.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    Detected Issues
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.issues_detected.map((issue, idx) => (
                      <Badge key={idx} variant="destructive" className="capitalize">{issue}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-3">
                {result.suggestions.map((suggestion, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <p>{suggestion}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-accent/30 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                Improved Email Version
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-card p-4 rounded-md border text-sm whitespace-pre-wrap leading-relaxed min-h-[200px]">
                {result.improved_email}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}