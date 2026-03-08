
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreCards } from "./ScoreCards";
import { ScoreChart } from "./ScoreChart";
import { Lightbulb, Info, FileText, CheckCircle, ShieldAlert, ShieldCheck, Shield } from "lucide-react";

interface Result {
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
}

export function ResultsDisplay({ result }: { result: Result }) {
  const overallScore = Math.round(
    Object.values(result.scores).reduce((a, b) => a + b, 0) / 6 * 10
  ) / 10;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'medium': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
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
              {result.spam_risk.reasons.length > 0 && (
                <div className="mt-4 pt-4 border-t border-current/10">
                  <p className="text-xs font-bold mb-2 uppercase tracking-wider">Security Observations:</p>
                  <ul className="text-xs space-y-1 opacity-90">
                    {result.spam_risk.reasons.map((reason, i) => (
                      <li key={i} className="flex gap-2">
                        <span>•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
                Email Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.issues_detected.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    Potential Issues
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
                AI Improved Email Rewrite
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
