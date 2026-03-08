"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, ChevronRight, FileSearch, Mail, Video, Mic, Clock, ShieldAlert, ShieldCheck, Shield, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);
  const [auditToDelete, setAuditToDelete] = useState<any>(null);

  // Email Audits Query
  const emailAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "users", user.uid, "emailAudits"),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user]);

  // Meeting Audits Query
  const meetingAuditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "users", user.uid, "meetingAudits"),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user]);

  const { data: emailAudits, isLoading: emailsLoading } = useCollection(emailAuditsQuery);
  const { data: meetingAudits, isLoading: meetingsLoading } = useCollection(meetingAuditsQuery);

  if (isUserLoading) return null;

  // Combine and sort audits by date
  const allAudits = [
    ...(emailAudits || []).map(a => ({ ...a, type: 'email' })),
    ...(meetingAudits || []).map(a => ({ ...a, type: 'meeting' }))
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getOverallScore = (audit: any) => {
    const scores = Object.values(audit.scores) as number[];
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10;
  };

  const handleDelete = () => {
    if (!auditToDelete || !firestore || !user) return;

    const collectionName = auditToDelete.type === 'email' ? 'emailAudits' : 'meetingAudits';
    const auditRef = doc(firestore, "users", user.uid, collectionName, auditToDelete.id);

    deleteDocumentNonBlocking(auditRef);
    setAuditToDelete(null);

    toast({
      title: "Audit Deleted",
      description: "The audit report has been permanently removed.",
    });
  };

  const isLoading = emailsLoading || meetingsLoading;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Audit History</h1>
            <p className="text-muted-foreground">Review and manage your past communication intelligence reports.</p>
          </div>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-medium">Retrieving your insights...</p>
          </div>
        ) : allAudits.length === 0 ? (
          <Card className="p-20 text-center border-dashed">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-muted rounded-full">
                <FileSearch className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">Your history is empty</h3>
              <p className="text-muted-foreground max-w-sm">Start your first audit to see detailed communication analytics and AI-powered suggestions here.</p>
              <div className="flex gap-4">
                <Button onClick={() => window.location.href='/dashboard'}>Go to Dashboard</Button>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allAudits.map((audit) => (
              <Card key={`${audit.type}-${audit.id}`} className="hover:shadow-md transition-shadow group relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${audit.type === 'email' ? 'bg-primary' : 'bg-accent'}`} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <Calendar className="h-3 w-3" />
                        {audit.createdAt ? format(new Date(audit.createdAt), 'MMM d, yyyy') : 'Recently'}
                      </Badge>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {audit.type === 'email' ? (
                          <><Mail className="h-3 w-3" /> Email Audit</>
                        ) : (
                          <>
                            {audit.mediaType === 'video' ? <Video className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                            Meeting Audit
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`h-12 w-12 rounded-full flex flex-col items-center justify-center border-2 ${audit.type === 'email' ? 'border-primary/20 bg-primary/5' : 'border-accent/20 bg-accent/5'}`}>
                        <span className={`text-lg font-bold ${audit.type === 'email' ? 'text-primary' : 'text-accent-foreground'}`}>
                          {getOverallScore(audit)}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAuditToDelete(audit);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="text-base font-headline line-clamp-2 mt-4 min-h-[3rem]">
                    {audit.type === 'email' 
                      ? (audit.emailText.length > 80 ? `${audit.emailText.substring(0, 80)}...` : audit.emailText)
                      : audit.summary.length > 80 ? `${audit.summary.substring(0, 80)}...` : audit.summary
                    }
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {audit.type === 'email' && audit.spamRisk && (
                    <div className={`flex items-center gap-2 text-xs px-2 py-1 rounded border ${
                      audit.spamRisk.riskLevel === 'high' ? 'bg-red-50 text-red-600 border-red-100' :
                      audit.spamRisk.riskLevel === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-emerald-50 text-emerald-600 border-emerald-100'
                    }`}>
                      {audit.spamRisk.riskLevel === 'high' ? <ShieldAlert className="h-3 w-3" /> : audit.spamRisk.riskLevel === 'medium' ? <Shield className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
                      <span className="font-semibold uppercase">{audit.spamRisk.riskLevel} Risk</span>
                    </div>
                  )}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-between ${audit.type === 'email' ? 'group-hover:bg-primary/10 group-hover:text-primary' : 'group-hover:bg-accent/10 group-hover:text-accent-foreground'}`}
                    onClick={() => setSelectedAudit(audit)}
                  >
                    View Report
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!auditToDelete} onOpenChange={(open) => !open && setAuditToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected {auditToDelete?.type} audit report. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Report
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Details Dialog */}
      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${selectedAudit?.type === 'email' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent-foreground'}`}>
                {selectedAudit?.type === 'email' ? <Mail className="h-5 w-5" /> : (selectedAudit?.mediaType === 'video' ? <Video className="h-5 w-5" /> : <Mic className="h-5 w-5" />)}
              </div>
              <div>
                <DialogTitle className="text-2xl font-headline">
                  {selectedAudit?.type === 'email' ? 'Email Quality Report' : 'Meeting Intelligence Report'}
                </DialogTitle>
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {selectedAudit?.createdAt && format(new Date(selectedAudit.createdAt), 'MMMM d, yyyy @ h:mm a')}
                </div>
              </div>
            </div>
          </DialogHeader>
          
          {selectedAudit && (
            <div className="mt-6">
              {selectedAudit.type === 'email' ? (
                <div className="space-y-6">
                  <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                      <FileSearch className="h-3 w-3" /> Original Draft
                    </h4>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{selectedAudit.emailText}</p>
                  </div>
                  <ResultsDisplay result={{
                    scores: selectedAudit.scores,
                    spam_risk: selectedAudit.spamRisk ? {
                      is_spam: selectedAudit.spamRisk.isSpam,
                      risk_level: selectedAudit.spamRisk.riskLevel,
                      reasons: selectedAudit.spamRisk.reasons
                    } : { is_spam: false, risk_level: 'low', reasons: [] },
                    issues_detected: selectedAudit.issuesDetected,
                    suggestions: selectedAudit.suggestions,
                    improved_email: selectedAudit.improvedEmail
                  }} />
                </div>
              ) : (
                <MeetingResults result={{
                  scores: selectedAudit.scores,
                  issues_detected: selectedAudit.issuesDetected,
                  behavioral_insights: selectedAudit.behavioralInsights,
                  summary: selectedAudit.summary,
                  action_items: selectedAudit.actionItems
                }} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
