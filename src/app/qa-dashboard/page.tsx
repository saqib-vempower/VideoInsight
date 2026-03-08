"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collectionGroup, query, orderBy, limit, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, TrendingDown, Users, AlertTriangle, Skull, CheckCircle2, BarChart3 } from "lucide-react";
import { PerformanceCharts } from "@/components/qa/PerformanceCharts";
import { DashboardMetrics } from "@/components/qa/DashboardMetrics";

export default function QADashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  // Queries for global metrics
  const emailAuditsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, "emailAudits"), orderBy("createdAt", "desc"), limit(1000));
  }, [firestore]);

  const meetingAuditsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, "meetingAudits"), orderBy("createdAt", "desc"), limit(1000));
  }, [firestore]);

  const { data: emails, isLoading: emailsLoading } = useCollection(emailAuditsQuery);
  const { data: meetings, isLoading: meetingsLoading } = useCollection(meetingAuditsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || emailsLoading || meetingsLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">Loading organizational intelligence...</p>
          </div>
        </div>
      </div>
    );
  }

  const allAudits = [...(emails || []), ...(meetings || [])];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600">
              <BarChart3 className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-widest">Quality Assurance Mode</span>
            </div>
            <h1 className="text-4xl font-headline font-black tracking-tight text-primary">QA Audit Dashboard</h1>
            <p className="text-muted-foreground">Monitoring quality trends, agent performance, and compliance metrics.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="px-3 py-1 bg-white shadow-sm border-emerald-200 text-emerald-700">
              <Users className="h-3 w-3 mr-2" />
              {allAudits.length} Total Audits
            </Badge>
          </div>
        </header>

        <DashboardMetrics emails={emails || []} meetings={meetings || []} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Quality Score Trends
              </CardTitle>
              <CardDescription>Daily average performance across all communication channels.</CardDescription>
            </CardHeader>
            <CardContent>
              <PerformanceCharts emails={emails || []} meetings={meetings || []} type="trend" />
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" />
                Agent Performance Distribution
              </CardTitle>
              <CardDescription>Comparing average scores by contributing agent ID.</CardDescription>
            </CardHeader>
            <CardContent>
              <PerformanceCharts emails={emails || []} meetings={meetings || []} type="agents" />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}