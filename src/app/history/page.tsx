"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, ChevronRight, FileSearch } from "lucide-react";
import { format } from "date-fns";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [selectedAudit, setSelectedAudit] = useState<any>(null);

  const auditsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, "users", user.uid, "emailAudits"),
      orderBy("createdAt", "desc")
    );
  }, [firestore, user]);

  const { data: audits, isLoading: auditsLoading } = useCollection(auditsQuery);

  if (isUserLoading) return null;

  const getOverallScore = (scores: any) => {
    return Math.round(Object.values(scores).reduce((a: any, b: any) => a + b, 0) / 6 * 10) / 10;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex justify-between items-center">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Meeting History</h1>
            <p className="text-muted-foreground">View your previously analyzed meeting reports.</p>
          </div>
        </header>

        {auditsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p>Loading history...</p>
          </div>
        ) : !audits || audits.length === 0 ? (
          <Card className="p-20 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-muted rounded-full">
                <FileSearch className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">No Meetings Found</h3>
              <p className="text-muted-foreground">You haven't analyzed any meeting transcripts yet.</p>
              <Button onClick={() => window.location.href='/dashboard'}>Go to Analyzer</Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {audits.map((audit) => (
              <Card key={audit.id} className="hover:shadow-md transition-shadow group">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {audit.createdAt ? format(new Date(audit.createdAt), 'MMM d, yyyy') : 'Recently'}
                    </Badge>
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary">{getOverallScore(audit.scores)}</span>
                    </div>
                  </div>
                  <CardTitle className="text-base font-headline line-clamp-2 mt-2">
                    {audit.emailText.substring(0, 100)}...
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-between group-hover:bg-primary/5 group-hover:text-primary"
                    onClick={() => setSelectedAudit(audit)}
                  >
                    View Insights
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline">Meeting Insights Report</DialogTitle>
          </DialogHeader>
          {selectedAudit && (
            <div className="space-y-6">
              <div className="bg-muted/50 p-4 rounded-lg border">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Transcript Snippet</h4>
                <p className="text-sm whitespace-pre-wrap italic">{selectedAudit.emailText.substring(0, 1000)}...</p>
              </div>
              <ResultsDisplay result={{
                scores: selectedAudit.scores,
                issues_detected: selectedAudit.issuesDetected,
                suggestions: selectedAudit.suggestions,
                improved_summary: selectedAudit.improvedEmail
              }} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
