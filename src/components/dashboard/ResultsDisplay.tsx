
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreCards } from "./ScoreCards";
import { ScoreChart } from "./ScoreChart";
import { 
  Lightbulb, 
  Info, 
  FileText, 
  CheckCircle, 
  ShieldAlert, 
  ShieldCheck, 
  Shield, 
  MessageSquare, 
  UserCheck,
  Copy,
  Check
} from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";
import { useToast } from "@/hooks/use-toast";

interface Result {
  id?: string;
  userId?: string;
  scores: {
    clarity: number;
    professionalism: number;
    grammar: number;
    tone: number;
    conciseness: number;
    structure: number;
  };
  spam_risk: {
    is_spam: boolean;
    risk_level: 'low' | 'medium' | 'high';
    reasons: string[];
  };
  issues_detected: string[];
  suggestions: string[];
  improved_email: string;
  qaFeedback?: {
    comment: string;
    qaUserId: string;
    updatedAt: string;
  };
}

interface ResultsDisplayProps {
  result: Result;
  isQAMode?: boolean;
}

export function ResultsDisplay({ result, isQAMode = false }: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const overallScore = Math.round(
    Object.values(result.scores).reduce((a, b) => (a as number) + (b as number), 0) / 6 * 10
  ) / 10;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'medium': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result.improved_email);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Improved email copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const RiskIcon = result.spam_risk.risk_level === 'high' ? ShieldAlert : result.spam_risk.risk_level === 'medium' ? Shield : ShieldCheck;

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-headline">Overall Quality Score</CardTitle>
              <div className="h-16 w-16 rounded-full border-4 border-primary flex items-center justify-center bg-card shadow-sm">
                <span className="text-2xl font-bold text-primary">{overallScore}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Based on key communication and professional standards.
              </p>
            </CardContent>
          </Card>

          {isQAMode && result.id && result.userId && (
            <FeedbackForm 
              auditId={result.id} 
              userId={result.userId} 
              type="email" 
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

          <Card className={getRiskColor(result.spam_risk.risk_level)}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-headline flex items-center gap-2">
                <RiskIcon className="h-4 w-4" />
                Spam & Security Audit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold capitalize">Risk Level: {result.spam_risk.risk_level}</p>
                  <p className="text-xs opacity-80">{result.spam_risk.is_spam ? "Content detected as potentially spammy." : "No major spam markers found."}</p>
                </div>
                <Badge variant={result.spam_risk.risk_level === 'low' ? 'outline' : 'destructive'} className="uppercase">
                  {result.spam_risk.risk_level} Risk
                </Badge>
              </div>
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
          <Card className="border-amber-200 bg-amber-50/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                AI Rewrite Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.issues_detected.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    Detected Quality Issues
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.issues_detected.map((issue, idx) => (
                      <Badge key={idx} variant="outline" className="capitalize bg-white border-destructive/20 text-destructive">{issue}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Actionable Suggestions</h4>
                {result.suggestions.map((suggestion, idx) => (
                  <div key={idx} className="flex gap-3 text-sm p-2 rounded-md bg-white border border-amber-100 shadow-sm transition-all hover:shadow-md">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <p className="text-foreground/90 font-medium leading-relaxed">{suggestion}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-accent/30 bg-accent/5 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                Optimized Rewrite
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 h-8"
                onClick={copyToClipboard}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="bg-card p-4 rounded-md border text-sm whitespace-pre-wrap leading-relaxed min-h-[200px] shadow-inner font-body">
                {result.improved_email}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
