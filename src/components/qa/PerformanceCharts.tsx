"use client";

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
import { format, parseISO, startOfDay } from "date-fns";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface PerformanceChartsProps {
  emails: any[];
  meetings: any[];
  type: 'trend' | 'agents';
}

export function PerformanceCharts({ emails, meetings, type }: PerformanceChartsProps) {
  const allAudits = [...emails, ...meetings];
  
  if (type === 'trend') {
    // Group by day
    const groupedData = allAudits.reduce((acc: any, curr) => {
      const date = format(new Date(curr.createdAt), 'MMM d');
      if (!acc[date]) acc[date] = { date, email: 0, emailCount: 0, meeting: 0, meetingCount: 0 };
      
      const scores = Object.values(curr.scores) as number[];
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      
      if (curr.emailText) {
        acc[date].email += avg;
        acc[date].emailCount += 1;
      } else {
        acc[date].meeting += avg;
        acc[date].meetingCount += 1;
      }
      return acc;
    }, {});

    const chartData = Object.values(groupedData).map((d: any) => ({
      name: d.date,
      Email: d.emailCount > 0 ? Math.round((d.email / d.emailCount) * 10) / 10 : null,
      Meeting: d.meetingCount > 0 ? Math.round((d.meeting / d.meetingCount) * 10) / 10 : null,
    })).sort((a: any, b: any) => new Date(a.name).getTime() - new Date(b.name).getTime());

    return (
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'white' }}
            />
            <Legend verticalAlign="top" height={36}/>
            <Line type="monotone" dataKey="Email" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} connectNulls />
            <Line type="monotone" dataKey="Meeting" stroke="hsl(var(--accent))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === 'agents') {
    // Group by User ID (Simulating agent performance)
    const agentDataMap = allAudits.reduce((acc: any, curr) => {
      const uid = curr.userId.substring(0, 6) + "..."; // Shorten ID for display
      if (!acc[uid]) acc[uid] = { name: uid, total: 0, count: 0 };
      
      const scores = Object.values(curr.scores) as number[];
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      
      acc[uid].total += avg;
      acc[uid].count += 1;
      return acc;
    }, {});

    const agentData = Object.values(agentDataMap).map((a: any) => ({
      name: a.name,
      score: Math.round((a.total / a.count) * 10) / 10
    })).sort((a: any, b: any) => b.score - a.score).slice(0, 8);

    return (
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={agentData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--muted))" />
            <XAxis type="number" domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <Tooltip cursor={{ fill: 'transparent' }} />
            <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={24}>
              {agentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.score >= 7.5 ? "hsl(var(--primary))" : entry.score >= 5 ? "hsl(var(--accent))" : "hsl(var(--destructive))"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return null;
}