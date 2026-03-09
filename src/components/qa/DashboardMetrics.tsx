
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Video, AlertTriangle, ShieldCheck, TrendingUp, XCircle } from "lucide-react";

interface DashboardMetricsProps {
  emails: any[];
  meetings: any[];
}

export function DashboardMetrics({ emails, meetings }: DashboardMetricsProps) {
  const all = [...emails, ...meetings];
  const audited = all.filter(a => a.qaAudit);
  
  const totalAudits = all.length;
  const passCount = audited.filter(a => a.qaAudit.status === 'pass').length;
  const fatalCount = audited.filter(a => a.qaAudit.isFatalError).length;
  
  const passRate = audited.length > 0 ? Math.round((passCount / audited.length) * 100) : 0;
  
  const avgScore = audited.length > 0 
    ? Math.round(audited.reduce((acc, curr) => acc + (curr.qaAudit.percentage || 0), 0) / audited.length) 
    : 0;

  const metrics = [
    {
      title: "Avg Quality Score",
      value: `${avgScore}%`,
      icon: <TrendingUp className="h-4 w-4 text-emerald-500" />,
      desc: "Organizational average",
      color: "border-l-emerald-500"
    },
    {
      title: "Pass Rate",
      value: `${passRate}%`,
      icon: <ShieldCheck className="h-4 w-4 text-primary" />,
      desc: "Based on final QA status",
      color: "border-l-primary"
    },
    {
      title: "Fatal Error Count",
      value: fatalCount,
      icon: <AlertTriangle className="h-4 w-4 text-red-500" />,
      desc: "Critical policy violations",
      color: "border-l-red-500"
    },
    {
      title: "Pending Audits",
      value: totalAudits - audited.length,
      icon: <Mail className="h-4 w-4 text-amber-500" />,
      desc: "Awaiting QA review",
      color: "border-l-amber-500"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m, i) => (
        <Card key={i} className={`border-l-4 ${m.color} shadow-md hover:scale-[1.02] transition-all`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground">{m.title}</CardTitle>
            {m.icon}
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{m.value}</div>
            <p className="text-[10px] font-medium text-muted-foreground mt-1">{m.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
