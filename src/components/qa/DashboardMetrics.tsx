"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Video, AlertTriangle, Skull, TrendingUp, CheckCircle2 } from "lucide-react";

interface DashboardMetricsProps {
  emails: any[];
  meetings: any[];
}

export function DashboardMetrics({ emails, meetings }: DashboardMetricsProps) {
  const calcAvg = (items: any[]) => {
    if (items.length === 0) return 0;
    const total = items.reduce((sum, item) => {
      const scores = Object.values(item.scores) as number[];
      return sum + (scores.reduce((a, b) => a + b, 0) / scores.length);
    }, 0);
    return Math.round((total / items.length) * 10) / 10;
  };

  const getOverallScore = (audit: any) => {
    const scores = Object.values(audit.scores) as number[];
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  };

  const avgEmail = calcAvg(emails);
  const avgMeeting = calcAvg(meetings);
  
  const allAudits = [...emails, ...meetings];
  const totalAudits = allAudits.length;
  
  const failures = allAudits.filter(a => getOverallScore(a) < 5).length;
  const fatalErrors = allAudits.filter(a => getOverallScore(a) < 3).length;
  
  const failureRate = totalAudits > 0 ? Math.round((failures / totalAudits) * 100) : 0;
  const fatalRate = totalAudits > 0 ? Math.round((fatalErrors / totalAudits) * 100) : 0;

  const metrics = [
    {
      title: "Avg Email Score",
      value: `${avgEmail}/10`,
      icon: <Mail className="h-4 w-4 text-primary" />,
      desc: "Based on grammar, tone, & clarity",
      color: "border-l-primary"
    },
    {
      title: "Avg Meeting Score",
      value: `${avgMeeting}/10`,
      icon: <Video className="h-4 w-4 text-accent" />,
      desc: "Productivity & actionability index",
      color: "border-l-accent"
    },
    {
      title: "Failure Rate",
      value: `${failureRate}%`,
      icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
      desc: "Audits with score below 5.0",
      color: "border-l-amber-500"
    },
    {
      title: "Fatal Error Rate",
      value: `${fatalRate}%`,
      icon: <Skull className="h-4 w-4 text-destructive" />,
      desc: "Audits with score below 3.0",
      color: "border-l-destructive"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m, i) => (
        <Card key={i} className={`border-l-4 ${m.color} shadow-sm transition-all hover:shadow-md`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{m.title}</CardTitle>
            {m.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{m.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{m.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}