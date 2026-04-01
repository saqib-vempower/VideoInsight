
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, 
  AlertCircle, 
  Users, 
  Target, 
  MessageSquare, 
  ListTodo, 
  BrainCircuit, 
  Activity, 
  UserCheck,
  Download,
  ExternalLink,
  Play
} from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";

interface MeetingResultsProps {
  result: {
    id?: string;
    userId?: string;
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
    qaFeedback?: {
      comment: string;
      qaUserId: string;
      updatedAt: string;
    };
  };
  isQAMode?: boolean;
}

export function MeetingResults({ result, isQAMode = false }: MeetingResultsProps) {
  const overallScore = Math.round(
    Object.values(result.scores).reduce((a, b) => a + b, 0) / 5 * 10
  ) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sidebar: Scores & Behavioral Highlights */}
      <div className="space-y-6">
        <Card className="bg-primary text-primary-foreground shadow-lg border-none overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity className="h-24 w-24" />
          </div>
          <CardHeader>
            <CardTitle className="font-headline tracking-tight">Productivity Index</CardTitle>
            <CardDescription className="text-primary-foreground/80">Overall meeting quality score</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-6">
            <div className="text-7xl font-black mb-2">{overallScore}</div>
            <div className="text-sm font-medium uppercase tracking-widest opacity-80">Score / 10.0</div>
          </CardContent>
        </Card>

        {/* Media Access Actions */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-headline flex items-center gap-2 text-primary">
              <Play className="h-4 w-4" />
              Recording Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button variant="default" className="w-full justify-start gap-2 shadow-sm" onClick={() => {}}>
              <Download className="h-4 w-4" />
              Download Recording
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2 border-primary/20" onClick={() => {}}>
              <ExternalLink className="h-4 w-4" />
              View Audit Video
            </Button>
            <p className="text-[10px] text-center text-muted-foreground mt-1 italic">
              Recordings are securely stored and encrypted.
            </p>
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
                Quality Assurance Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm italic text-muted-foreground">"{result.qaFeedback.comment}"</p>
              <p className="text-[10px] uppercase tracking-tighter text-emerald-600 mt-2 font-bold">
                Reviewer: {result.qaFeedback.qaUserId.substring(0, 8)}...
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Efficiency Blockers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.issues_detected.length > 0 ? (
              result.issues_detected.map((issue, i) => (
                <Badge key={i} variant="secondary" className="w-full justify-start font-normal text-sm py-2 px-3 bg-muted/50 border-none hover:bg-muted">
                  <span className="mr-2 text-destructive font-bold">•</span>
                  {issue}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground italic">No major issues detected.</p>
            )}
          </CardContent>
        </Card>

        {result.behavioral_insights && result.behavioral_insights.length > 0 && (
          <Card className="border-accent/40 bg-accent/5 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2 text-accent-foreground">
                <BrainCircuit className="h-5 w-5" />
                NLP Behavioral Cues
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.behavioral_insights.map((insight, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="h-1.5 w-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm leading-relaxed text-muted-foreground italic">"{insight}"</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content: Detailed Analysis */}
      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(result.scores).map(([key, value]) => (
            <Card key={key} className="border-none bg-muted/30">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{key}</span>
                    <span className="text-2xl font-black">{value}</span>
                  </div>
                  <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center ${value >= 8 ? 'border-emerald-500 text-emerald-600' : value >= 5 ? 'border-amber-500 text-amber-600' : 'border-destructive text-destructive'}`}>
                    <span className="text-xs font-bold">{value * 10}%</span>
                  </div>
                </div>
                <Progress value={value * 10} className={`h-1.5 ${value >= 8 ? '[&>div]:bg-emerald-500' : value >= 5 ? '[&>div]:bg-amber-500' : '[&>div]:bg-destructive'}`} />
              </CardContent>
            </Card>
          ))}
        </div>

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

        <Card className="shadow-sm border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-600">
              <ListTodo className="h-5 w-5" />
              Action Items & Next Steps
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3">
            {result.action_items.map((item, i) => (
              <div key={i} className="flex gap-4 items-start p-4 rounded-xl bg-muted/20 border border-muted/50 hover:bg-muted/30 transition-colors">
                <div className="bg-emerald-500 rounded-full p-1 mt-0.5">
                  <CheckCircle className="h-3 w-3 text-white" />
                </div>
                <span className="text-sm font-medium leading-tight">{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
