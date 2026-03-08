
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, Users, Target, MessageSquare, ListTodo, BrainCircuit } from "lucide-react";
import { ScoreChart } from "@/components/dashboard/ScoreChart";

interface MeetingResultsProps {
  result: {
    scores: {
      clarity: number;
      productivity: number;
      participation: number;
      actionability: number;
      tone: number;
    };
    issues_detected: string[];
    behavioral_insights?: string[];
    summary: string;
    action_items: string[];
  };
}

export function MeetingResults({ result }: MeetingResultsProps) {
  const overallScore = Math.round(
    Object.values(result.scores).reduce((a, b) => a + b, 0) / 5 * 10
  ) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Sidebar: Scores & Issues */}
      <div className="space-y-6">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle>Overall Meeting Quality</CardTitle>
            <CardDescription className="text-primary-foreground/80">Composite productivity index</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="text-6xl font-bold mb-2">{overallScore}</div>
            <div className="text-sm opacity-80">Out of 10 points</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Detected Issues
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.issues_detected.map((issue, i) => (
              <Badge key={i} variant="secondary" className="w-full justify-start font-normal text-sm py-1">
                • {issue}
              </Badge>
            ))}
          </CardContent>
        </Card>

        {result.behavioral_insights && result.behavioral_insights.length > 0 && (
          <Card className="border-accent bg-accent/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-accent">
                <BrainCircuit className="h-5 w-5" />
                Behavioral Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.behavioral_insights.map((insight, i) => (
                <p key={i} className="text-sm leading-relaxed italic">"{insight}"</p>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content: Scores Breakdown & Summary */}
      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(result.scores).map(([key, value]) => (
            <Card key={key}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold capitalize text-muted-foreground">{key}</span>
                  <span className="text-lg font-bold">{value}/10</span>
                </div>
                <Progress value={value * 10} className="h-2" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">{result.summary}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListTodo className="h-5 w-5 text-emerald-500" />
              Action Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.action_items.map((item, i) => (
              <div key={i} className="flex gap-3 items-start p-3 rounded-lg bg-muted/30">
                <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
