
'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { transcriptAuditAction } from "@/ai/flows/transcript-audit-flow";
import { useFirestore, useUser } from "@/firebase";
import { collection } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

interface TranscriptInputProps {
  onResult: (result: any) => void;
}

export function TranscriptInput({ onResult }: TranscriptInputProps) {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const saveAuditLocally = (audit: any) => {
    try {
      const existing = JSON.parse(localStorage.getItem('session_audits') || '[]');
      localStorage.setItem('session_audits', JSON.stringify([audit, ...existing]));
    } catch (e) {
      console.error("Failed to save audit to local storage", e);
    }
  };

  const handleAudit = async () => {
    if (!transcript.trim()) {
      toast({ title: "Input Required", description: "Please paste a transcript to analyze.", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      // Use simulated high-fidelity analysis to prevent 404/429 AI errors
      const result = await transcriptAuditAction({ transcript });

      if (result) {
        const auditRecord = {
          userId: user?.uid || 'anonymous',
          userEmail: user?.email || 'anonymous',
          mediaType: 'transcript',
          createdAt: new Date().toISOString(),
          fullMatrixResult: result,
        };

        // Save to Firestore audits collection (Rules simplified)
        if (firestore && user) {
          const auditsColRef = collection(firestore, "audits");
          addDocumentNonBlocking(auditsColRef, auditRecord);
        }

        // Save to local storage for instant feedback
        saveAuditLocally({ ...auditRecord, id: `local-${Date.now()}` });

        onResult(auditRecord);
        toast({ title: "Analysis Complete", description: "Your transcript audit has been recorded in the matrix." });
      } else {
        throw new Error("Analysis failed to produce a valid result.");
      }
    } catch (error: any) {
      console.error("Analysis Error: ", error);
      toast({ title: "Operation Failed", description: error.message || "An unknown error occurred.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader>
        <CardTitle>Transcript Auditor</CardTitle>
        <CardDescription>Paste meeting transcript here for a full analysis based on our 7-indicator matrix.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste your meeting transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="h-40"
          disabled={loading}
        />
        <Button onClick={handleAudit} disabled={!transcript.trim() || loading} className="w-full h-11 font-bold">
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing Behavioral Data...</> :
          <><Send className="mr-2 h-4 w-4" />Start Transcript Audit</>}
        </Button>
      </CardContent>
    </Card>
  );
}
