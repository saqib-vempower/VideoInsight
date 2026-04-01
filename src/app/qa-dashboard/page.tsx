
"use client";

import { useEffect, useState, useReducer } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collectionGroup, query, orderBy, limit, doc, collection } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Loader2, 
  BarChart3, 
  Users, 
  Mail, 
  Video, 
  ShieldCheck,
  MessageCircle,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  XCircle,
  ChevronRight
} from "lucide-react";
import { format } from "date-fns";
import { DashboardMetrics } from "@/components/qa/DashboardMetrics";
import { PerformanceCharts } from "@/components/qa/PerformanceCharts";
import { IssueReportForm } from "@/components/qa/IssueReportForm";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { MeetingResults } from "@/components/meetings/MeetingResults";

const initialState = { selectedAudit: null, isReportFormOpen: false };

function reducer(state, action) {
  switch (action.type) {
    case 'SET_AUDIT':
      return { ...state, selectedAudit: action.payload };
    case 'TOGGLE_REPORT_FORM':
      return { ...state, isReportFormOpen: !state.isReportFormOpen };
    default:
      return state;
  }
}

export default function QADashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [activeTab, setActiveTab] = useState("overview");

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user]);
  
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const emailAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || !['qa', 'admin'].includes(profile.role)) return null;
    return query(collectionGroup(firestore, "emailAudits"), orderBy("createdAt", "desc"), limit(100));
  }, [firestore, user, profile, isProfileLoading]);

  const meetingAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || !['qa', 'admin'].includes(profile.role)) return null;
    return query(collectionGroup(firestore, "meetingAudits"), orderBy("createdAt", "desc"), limit(100));
  }, [firestore, user, profile, isProfileLoading]);

  const usersQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || !['qa', 'admin'].includes(profile.role)) return null;
    return query(collection(firestore, "users"), limit(50));
  }, [firestore, user, profile, isProfileLoading]);

  const issuesQuery = useMemoFirebase(() => {
    if (!firestore || !user || isProfileLoading || !profile || !['qa', 'admin'].includes(profile.role)) return null;
    return query(collection(firestore, "issues"), orderBy("createdAt", "desc"));
  }, [firestore, user, profile, isProfileLoading]);

  const { data: emails, isLoading: emailsLoading, error: emailsError } = useCollection(emailAuditsQuery);
  const { data: meetings, isLoading: meetingsLoading, error: meetingsError } = useCollection(meetingAuditsQuery);
  const { data: allUsers, isLoading: usersLoading, error: usersError } = useCollection(usersQuery);
  const { data: issues, isLoading: issuesLoading, error: issuesError, forceUpdate: forceIssuesUpdate } = useCollection(issuesQuery);

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/login");
    if (!isProfileLoading && profile && !['qa', 'admin'].includes(profile.role)) router.push("/dashboard");
  }, [user, isUserLoading, profile, isProfileLoading, router]);

  if (isUserLoading || isProfileLoading || (profile && (emailsLoading || meetingsLoading || usersLoading || issuesLoading))) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const allAudits = [
    ...(emails || []).map(a => ({ ...a, type: 'email' })),
    ...(meetings || []).map(a => ({ ...a, type: 'meeting' }))
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase tracking-widest text-xs">
              <ShieldCheck className="h-4 w-4" />
              Organizational Quality Portal
            </div>
            <h1 className="text-4xl font-headline font-black text-primary">Global QA Audit Management</h1>
            <p className="text-muted-foreground max-w-2xl">Monitor team performance, deliver standardized coaching, and track organization-wide quality trends.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 px-4 py-2">
              <TrendingUp className="h-4 w-4 mr-2" />
              Pass Rate: 84%
            </Badge>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-4 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="issues">Issue Tracker</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8 animate-in fade-in duration-500">
             <DashboardMetrics emails={emails || []} meetings={meetings || []} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      Recent Audits Pending Review
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y">
                      {allAudits.slice(0, 10).map((audit) => (
                        <div key={audit.id} className="p-4 hover:bg-muted/50 transition-colors flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg ${audit.type === 'email' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                              {audit.type === 'email' ? <Mail className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                            </div>
                            <div>
                              <p className="font-bold text-sm">Agent: {audit.userId?.substring(0, 8)}...</p>
                              <p className="text-xs text-muted-foreground">{format(new Date(audit.createdAt), 'MMM d, h:mm a')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {audit.qaAudit ? (
                              <Badge variant="outline" className={`gap-1 ${audit.qaAudit.status === 'pass' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-700'}`}>
                                {audit.qaAudit.status === 'pass' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                {audit.qaAudit.status?.toUpperCase()}
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="bg-amber-100 text-amber-700">Needs Review</Badge>
                            )}
                            <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'SET_AUDIT', payload: audit })}>
                              Audit <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="space-y-6">
                 <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      Quality Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformanceCharts emails={emails || []} meetings={meetings || []} type="trend" />
                  </CardContent>
                </Card>
                <Card className="border-emerald-200">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2 text-emerald-700">
                      <BookOpen className="h-5 w-5" />
                      Learning Center
                    </CardTitle>
                    <CardDescription>Best practices for team training.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start text-xs h-8">Email Writing Guidelines</Button>
                    <Button variant="outline" className="w-full justify-start text-xs h-8">Meeting Etiquette SOP</Button>
                    <Button variant="outline" className="w-full justify-start text-xs h-8">Compliance Disclaimer Library</Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Agents</CardTitle>
                  <CardDescription>Highest average quality scores this month.</CardDescription>
                </CardHeader>
                <CardContent>
                  <PerformanceCharts emails={emails || []} meetings={meetings || []} type="agents" />
                </CardContent>
              </Card>
              <Card className="border-red-100 bg-red-50/10">
                <CardHeader>
                  <CardTitle className="text-red-700 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Fatal Error Monitoring
                  </CardTitle>
                  <CardDescription>Automatic fails detected in recent audits.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-red-100">
                    {allAudits.filter(a => a.qaAudit?.isFatalError).slice(0, 5).map(a => (
                      <div key={a.id} className="p-4 flex justify-between items-center">
                        <span className="text-sm font-medium">Agent: {a.userId?.substring(0, 8)}...</span>
                        <Badge variant="destructive" className="text-[10px]">FATAL: {a.qaAudit.fatalErrorReason}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Training Tab */}
          <TabsContent value="training" className="space-y-6">
             <Card>
              <CardHeader>
                <CardTitle>Team Training & Clearance Status</CardTitle>
                <CardDescription>Monitor clearance for production-ready agents.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {allUsers?.filter(u => u.role === 'user').map(u => (
                    <div key={u.id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center font-bold text-xs uppercase">
                          {u.email?.[0]}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{u.email}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Joined {format(new Date(u.createdAt), 'MMM yyyy')}</p>
                        </div>
                      </div>
                      <div className="flex gap-4 items-center">
                        <div className="text-right">
                          <p className="text-[10px] font-bold uppercase text-muted-foreground">Training</p>
                          <Badge variant={u.trainingStatus === 'completed' ? 'outline' : 'secondary'} className={u.trainingStatus === 'completed' ? 'border-emerald-200 text-emerald-700' : ''}>
                            {u.trainingStatus?.replace('_', ' ') || 'not started'}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold uppercase text-muted-foreground">Clearance</p>
                          <Badge variant={u.qaClearance === 'approved' ? 'default' : 'secondary'} className={u.qaClearance === 'approved' ? 'bg-emerald-600' : ''}>
                            {u.qaClearance || 'pending'}
                          </Badge>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Issues Tab */}
          <TabsContent value="issues" className="space-y-6">
             <Card className="border-dashed">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Process Issue Tracker
                  </CardTitle>
                  <CardDescription>Identify and track systemic communication problems across the organization.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="divide-y">
                    {issues?.map(issue => (
                      <div key={issue.id} className="p-4 bg-muted/30 rounded-lg border border-muted-foreground/10 space-y-2">
                        <div className="flex justify-between">
                          <p className="font-bold text-sm">{issue.title}</p>
                          <Badge variant="outline" className={issue.status === 'open' ? "text-amber-600 border-amber-200" : "text-emerald-600 border-emerald-200"}>{issue.status.toUpperCase()}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{issue.description}</p>
                        <p className="text-[10px] italic text-muted-foreground">Reported by {issue.reportedByEmail} on {format(new Date(issue.createdAt), 'MMM d, yyyy')}</p>
                      </div>
                    ))}
                  </div>
                  <Dialog open={state.isReportFormOpen} onOpenChange={() => dispatch({ type: 'TOGGLE_REPORT_FORM' })}>
                    <DialogTrigger asChild>
                      <Button className="w-full">Report New Process Issue</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Report a New Process Issue</DialogTitle>
                      </DialogHeader>
                      <IssueReportForm 
                        onIssueReported={forceIssuesUpdate}
                        closeDialog={() => dispatch({ type: 'TOGGLE_REPORT_FORM' })}
                      />
                    </DialogContent>
                  </Dialog>
                </CardContent>
             </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!state.selectedAudit} onOpenChange={() => dispatch({ type: 'SET_AUDIT', payload: null })}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-headline">
              <MessageCircle className="h-6 w-6 text-primary" />
              Quality Evaluation: Agent {state.selectedAudit?.userId?.substring(0, 8) || 'Unknown'}...
            </DialogTitle>
          </DialogHeader>
          
          {state.selectedAudit && (
            <div className="mt-4">
              {state.selectedAudit.type === 'email' ? (
                <ResultsDisplay 
                  isQAMode={true}
                  result={{
                    id: state.selectedAudit.id,
                    userId: state.selectedAudit.userId,
                    scores: state.selectedAudit.scores || state.selectedAudit.aiScores,
                    spam_risk: state.selectedAudit.spamRisk || { is_spam: false, risk_level: 'low', reasons: [] },
                    issues_detected: state.selectedAudit.issuesDetected || [],
                    suggestions: state.selectedAudit.suggestions || [],
                    improved_email: state.selectedAudit.improvedEmail || state.selectedAudit.emailText,
                    qaFeedback: state.selectedAudit.qaAudit,
                    emailText: state.selectedAudit.emailText
                  }} 
                />
              ) : (
                <MeetingResults 
                  isQAMode={true}
                  result={{
                    id: state.selectedAudit.id,
                    userId: state.selectedAudit.userId,
                    scores: state.selectedAudit.scores,
                    issues_detected: state.selectedAudit.issuesDetected || [],
                    behavioral_insights: state.selectedAudit.behavioralInsights || [],
                    summary: state.selectedAudit.summary,
                    action_items: state.selectedAudit.actionItems || [],
                    qaFeedback: state.selectedAudit.qaAudit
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
