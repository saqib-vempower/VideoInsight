
'use client';

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, ChevronRight, FileSearch, Video, Mic, Clock, Trash2, FileText } from "lucide-react";
import { format, isValid } from "date-fns";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const toDate = (val: any): Date | null => {
  if (!val) return null;
  if (typeof val === 'object' && val.seconds !== undefined) {
    return new Date(val.seconds * 1000);
  }
  const d = new Date(val);
  return isValid(d) ? d : null;
};

export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);
  const [auditToDelete, setAuditToDelete] = useState<any>(null);

  // Global query: removed userId filter
  const auditsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, "audits"),
      orderBy("createdAt", "desc")
    );
  }, [firestore]);

  const { data: audits, isLoading } = useCollection(auditsQuery);

  if (isUserLoading) return null;

  const allAudits = (audits || []).map(a => ({
    ...a,
    type: a.mediaType === 'transcript' ? 'transcript' : 'meeting'
  }));

  const getOverallScore = (audit: any) => {
    const m = audit.fullMatrixResult;
    if (!m) return 0;

    const allScores: number[] = [];
    const categories = [
      'clarityAndArticulation',
      'toneAndEngagement',
      'confidenceAndBodyLanguage',
      'knowledgeAndExpertise',
      'feedbackMechanism',
      'clarificationsAndFollowUps',
      'timing'
    ];
    
    categories.forEach(catKey => {
      const category = m[catKey];
      if (category) {
        Object.entries(category).forEach(([key, value]) => {
          if (key !== 'overallCategory' && typeof value === 'object' && value !== null && 'score' in value) {
            allScores.push((value as any).score);
          }
        });
      }
    });

    const top20Sum = allScores
      .sort((a, b) => b - a)
      .slice(0, 20)
      .reduce((acc, curr) => acc + curr, 0);

    return top20Sum;
  };

  const handleDelete = () => {
    if (!auditToDelete || !firestore || !user) return;
    const auditRef = doc(firestore, "audits", auditToDelete.id);
    deleteDocumentNonBlocking(auditRef);
    setAuditToDelete(null);
    toast({
      title: "Audit Deleted",
      description: "The audit report has been permanently removed.",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Global Audit History</h1>
            <p className="text-muted-foreground">Review and manage all recordings and transcript reports across the platform.</p>
          </div>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-medium">Retrieving insights...</p>
          </div>
        ) : allAudits.length === 0 ? (
          <Card className="p-20 text-center border-dashed">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-muted rounded-full">
                <FileSearch className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">History is empty</h3>
              <p className="text-muted-foreground max-w-sm">No audits have been recorded yet.</p>
              <div className="flex gap-4">
                <Button onClick={() => window.location.href='/dashboard'}>Go to Dashboard</Button>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allAudits.map((audit) => (
              <Card key={audit.id} className="hover:shadow-md transition-shadow group relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${audit.type === 'transcript' ? 'bg-primary' : 'bg-accent'}`} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <Calendar className="h-3 w-3" />
                        {audit.createdAt ? format(toDate(audit.createdAt) || new Date(), 'MMM d, yyyy') : 'Recently'}
                      </Badge>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {audit.type === 'transcript' ? (
                          <><FileText className="h-3 w-3" /> Transcript Audit</>
                        ) : (
                          <>
                            {audit.mediaType === 'video' ? <Video className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                            Media Audit
                          </>
                        )}
                      </div>
                      <div className="text-[10px] font-black text-primary truncate max-w-[150px]">
                        BY: {audit.userEmail || 'Anonymous'}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`h-12 w-12 rounded-full flex flex-col items-center justify-center border-2 ${audit.type === 'transcript' ? 'border-primary/20 bg-primary/5' : 'border-accent/20 bg-accent/5'}`}>
                        <span className={`text-lg font-bold ${audit.type === 'transcript' ? 'text-primary' : 'text-accent-foreground'}`}>
                          {getOverallScore(audit)}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => { e.stopPropagation(); setAuditToDelete(audit); }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="text-base font-headline line-clamp-2 mt-4 min-h-[3rem]">
                    {audit.type === 'transcript' 
                      ? (audit.fullMatrixResult?.summary?.keyStrengths || 'Presentation Transcript...')
                      : (audit.fullMatrixResult?.summary?.keyStrengths || 'Analysis Report...')
                    }
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-between ${audit.type === 'transcript' ? 'group-hover:bg-primary/10 group-hover:text-primary' : 'group-hover:bg-accent/10 group-hover:text-accent-foreground'}`}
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

      <AlertDialog open={!!auditToDelete} onOpenChange={(open) => !open && setAuditToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected audit report. This action cannot be undone.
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

      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${selectedAudit?.type === 'transcript' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent-foreground'}`}>
                {selectedAudit?.type === 'transcript' ? <FileText className="h-5 w-5" /> : (selectedAudit?.mediaType === 'video' ? <Video className="h-5 w-5" /> : <Mic className="h-5 w-5" />)}
              </div>
              <div>
                <DialogTitle className="text-2xl font-headline">
                  {selectedAudit?.type === 'transcript' ? 'Transcript Matrix Report' : 'Media Intelligence Report'}
                </DialogTitle>
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {selectedAudit?.createdAt && format(toDate(selectedAudit.createdAt) || new Date(), 'MMMM d, yyyy @ h:mm a')}
                </div>
              </div>
            </div>
          </DialogHeader>
          
          {selectedAudit && (
            <div className="mt-6">
              {selectedAudit.type === 'transcript' ? (
                <TranscriptResults result={selectedAudit} />
              ) : (
                <MeetingResults result={selectedAudit} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
