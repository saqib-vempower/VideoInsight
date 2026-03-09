
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Check,
  XCircle,
  AlertTriangle,
  History
} from "lucide-react";
import { FeedbackForm } from "@/components/qa/FeedbackForm";
import { useToast } from "@/hooks/use-toast";

interface ResultsDisplayProps {
  result: any;
  isQAMode?: boolean;
}

export function ResultsDisplay({ result, isQAMode = false }: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result.improved_email);
    setCopied(true);
    toast({ title: "Copied!", description: "Improved email copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  const qa = result.qaFeedback || result.qaAudit;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {qa && (
        <Card className={`border-2 shadow-lg overflow-hidden ${qa.status === 'pass' ? 'border-emerald-200' : 'border-red-200'}`}>
          <div className={`p-4 flex items-center justify-between ${qa.status === 'pass' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
            <div className="flex items-center gap-3">
              {qa.status === 'pass' ? <CheckCircle className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
              <div>
                <h3 className="text-lg font-black tracking-tight uppercase">Audit Result: {qa.status?.toUpperCase()}</h3>
                <p className="text-xs opacity-90">Reviewed by QA Auditor {qa.auditedBy?.substring(0, 8)}...</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black">{qa.percentage || 0}%</span>
              <p className="text-[10px] uppercase font-bold opacity-80">Scorecard result</p>
            </div>
          </div>
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-white">
            {qa.isFatalError && (
              <div className="md:col-span-2 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
                <ShieldAlert className="h-6 w-6 shrink-0" />
                <div>
                  <p className="font-bold uppercase text-xs">FATAL ERROR DETECTED</p>
                  <p className="text-sm">{qa.fatalErrorReason}</p>
                </div>
              </div>
            )}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-600 border-b border-emerald-100 pb-1 flex items-center gap-2">
                <CheckCircle className="h-3 w-3" /> Core Strengths
              </h4>
              <ul className="space-y-1">
                {qa.strengths?.map((s: string, i: number) => (
                  <li key={i} className="text-sm font-medium flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" /> {s}
                  </li>
                )) || <p className="text-xs italic text-muted-foreground">No specific strengths noted.</p>}
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-amber-600 border-b border-amber-100 pb-1 flex items-center gap-2">
                <AlertTriangle className="h-3 w-3" /> Key Improvements
              </h4>
              <ul className="space-y-1">
                {qa.improvements?.map((im: string, i: number) => (
                  <li key={i} className="text-sm font-medium flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-amber-500" /> {im}
                  </li>
                )) || <p className="text-xs italic text-muted-foreground">No specific improvements noted.</p>}
              </ul>
            </div>
            {qa.coachingRecommendation && (
              <div className="md:col-span-2 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <h4 className="text-xs font-bold uppercase text-blue-700 mb-1 flex items-center gap-2">
                  <UserCheck className="h-3 w-3" /> Coaching Recommendation
                </h4>
                <p className="text-sm italic">"{qa.coachingRecommendation}"</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isQAMode && result.id && result.userId && (
        <FeedbackForm 
          auditId={result.id} 
          userId={result.userId} 
          type="email" 
          existingFeedback={qa} 
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" /> AI Quality Benchmarks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreCards scores={result.scores} />
              <ScoreChart scores={result.scores} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
           <Card className="border-accent/30 bg-accent/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                Audited Draft
              </CardTitle>
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="bg-white p-4 rounded-md border text-sm whitespace-pre-wrap leading-relaxed shadow-inner">
                {result.emailText}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-amber-50/20 border-amber-200">
             <CardHeader>
                <CardTitle className="text-sm uppercase tracking-widest text-amber-700 flex items-center gap-2">
                   <Lightbulb className="h-4 w-4" /> AI Improvement Suggestions
                </CardTitle>
             </CardHeader>
             <CardContent className="space-y-2">
                {result.suggestions?.map((s: string, i: number) => (
                  <div key={i} className="p-2 bg-white border border-amber-100 rounded-md text-xs font-medium flex gap-2">
                    <span className="text-emerald-500">✔</span> {s}
                  </div>
                ))}
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
