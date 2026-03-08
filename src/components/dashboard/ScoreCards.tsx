"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertCircle, Sparkles, MessageSquare, Briefcase, FileText } from "lucide-react";

interface Scores {
  clarity: number;
  productivity: number;
  participation: number;
  actionability: number;
  tone: number;
  structure: number;
}

const scoreIcons = {
  clarity: <Sparkles className="h-4 w-4" />,
  productivity: <Briefcase className="h-4 w-4" />,
  participation: <CheckCircle2 className="h-4 w-4" />,
  tone: <MessageSquare className="h-4 w-4" />,
  actionability: <AlertCircle className="h-4 w-4" />,
  structure: <FileText className="h-4 w-4" />,
};

export function ScoreCards({ scores }: { scores: Scores }) {
  const getScoreColor = (val: number) => {
    if (val >= 8) return "text-emerald-500";
    if (val >= 5) return "text-amber-500";
    return "text-destructive";
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {Object.entries(scores).map(([key, value]) => (
        <Card key={key} className="overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
          <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              {scoreIcons[key as keyof typeof scoreIcons]}
              {key}
            </CardTitle>
            <span className={`text-lg font-bold ${getScoreColor(value)}`}>{value}/10</span>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            <Progress value={value * 10} className="h-1.5" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
