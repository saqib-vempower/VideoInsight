"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collectionGroup, query, orderBy, limit, doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Loader2, 
  BarChart3, 
  Users, 
  Mail, 
  Video, 
  Mic, 
  Calendar, 
  ChevronRight, 
  ShieldCheck,
  MessageCircle,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { DashboardMetrics } from "@/components/qa/DashboardMetrics";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { MeetingResults } from "@/components/meetings/MeetingResults";

export default function QADashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);

  // Check if current user has QA role
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user]);
  
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  // Queries for all audits across the organization
  // Only create the query if the user is authenticated, the profile is loaded, and the role is explicitly 'qa'
  const emailAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || profile.role !== 'qa') return null;
    return query(collectionGroup(firestore, "emailAudits"), orderBy("createdAt", "desc"), limit(100));
  }, [firestore, user, profile, isProfileLoading]);

  const meetingAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || profile.role !== 'qa') return null;
    return query(collectionGroup(firestore, "meetingAudits"), orderBy("createdAt", "desc"), limit(100));
  }, [firestore, user, profile, isProfileLoading]);

  const { data: emails, isLoading: emailsLoading } = useCollection(emailAuditsQuery);
  const { data: meetings, isLoading: meetingsLoading } = useCollection(meetingAuditsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  // Strict redirect if we've loaded the profile and the user is NOT a QA
  useEffect(() => {
    if (!isProfileLoading && profile && profile.role !== 'qa') {
      router.push("/dashboard");
    }
  }, [profile, isProfileLoading, router]);

  if (isUserLoading || isProfileLoading || (profile?.role === 'qa' && (emailsLoading || meetingsLoading))) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Authenticating QA Session...</p>
          </div>
        </div>
      </div>
    );
  }

  // Double-check role before rendering content
  if (!profile || profile.role !== 'qa') {
    return null;
  }

  const allAudits = [
    ...(emails || []).map(a => ({ ...a, type: 'email' })),
    ...(meetings || []).map(a => ({ ...a, type: 'meeting' }))
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getOverallScore = (audit: any) => {
    const scores = Object.values(audit.scores) as number[];
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600">
              <BarChart3 className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-widest">Quality Assurance Portal</span>
            </div>
            <h1 className="text-4xl font-headline font-black tracking-tight text-primary">Global Audit Management</h1>
            <p className="text-muted-foreground">Monitor organizational quality and provide constructive feedback to team members.</p>
          </div>
          <Badge variant="outline" className="px-3 py-1 bg-white shadow-sm border-emerald-200 text-emerald-700">
            <Users className="h-3 w-3 mr-2" />
            {allAudits.length} Audits Found
          </Badge>
        </header>

        <DashboardMetrics emails={emails || []} meetings={meetings || []} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allAudits.map((audit) => (
            <Card key={audit.id} className="hover:shadow-md transition-shadow group">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-tighter">
                      Agent: {audit.userId?.substring(0, 8) || 'Unknown'}...
                    </Badge>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {audit.type === 'email' ? <Mail className="h-3 w-3" /> : <Video className="h-3 w-3" />}
                      {audit.type === 'email' ? 'Email Audit' : 'Meeting Audit'}
                    </div>
                  </div>
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center border-2 font-bold ${getOverallScore(audit) >= 8 ? 'border-emerald-200 text-emerald-600 bg-emerald-50' : 'border-amber-200 text-amber-600 bg-amber-50'}`}>
                    {getOverallScore(audit)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {audit.createdAt ? format(new Date(audit.createdAt), 'MMM d, yyyy') : 'Recent'}
                  </div>
                  {audit.qaFeedback ? (
                    <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-100 bg-emerald-50">
                      <ShieldCheck className="h-2 w-2 mr-1" /> Reviewed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-100 bg-amber-50">
                      <Clock className="h-2 w-2 mr-1" /> Pending Review
                    </Badge>
                  )}
                </div>
                <Button 
                  variant="ghost" 
                  className="w-full justify-between group-hover:bg-primary/5 group-hover:text-primary"
                  onClick={() => setSelectedAudit(audit)}
                >
                  {audit.qaFeedback ? "View & Edit Feedback" : "Review & Add Feedback"}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-headline">
              <MessageCircle className="h-6 w-6 text-primary" />
              Quality Review: Agent {selectedAudit?.userId?.substring(0, 8) || 'Unknown'}...
            </DialogTitle>
          </DialogHeader>
          
          {selectedAudit && (
            <div className="mt-4">
              {selectedAudit.type === 'email' ? (
                <ResultsDisplay 
                  isQAMode={true}
                  result={{
                    id: selectedAudit.id,
                    userId: selectedAudit.userId,
                    scores: selectedAudit.scores,
                    spam_risk: selectedAudit.spamRisk ? {
                      is_spam: selectedAudit.spamRisk.isSpam,
                      risk_level: selectedAudit.spamRisk.riskLevel,
                      reasons: selectedAudit.spamRisk.reasons
                    } : { is_spam: false, risk_level: 'low', reasons: [] },
                    issues_detected: selectedAudit.issuesDetected,
                    suggestions: selectedAudit.suggestions,
                    improved_email: selectedAudit.improvedEmail,
                    qaFeedback: selectedAudit.qaFeedback
                  }} 
                />
              ) : (
                <MeetingResults 
                  isQAMode={true}
                  result={{
                    id: selectedAudit.id,
                    userId: selectedAudit.userId,
                    scores: selectedAudit.scores,
                    issues_detected: selectedAudit.issuesDetected,
                    behavioral_insights: selectedAudit.behavioralInsights,
                    summary: selectedAudit.summary,
                    action_items: selectedAudit.actionItems,
                    qaFeedback: selectedAudit.qaFeedback
                  }} 
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
