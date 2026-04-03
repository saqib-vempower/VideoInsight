'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { transcriptAuditAction } from "@/ai/flows/transcript-audit-flow";

interface TranscriptInputProps {
  onResult: (result: any) => void;
}

export function TranscriptInput({ onResult }: TranscriptInputProps) {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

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
      toast({ title: "Empty Transcript", description: "Please provide text to analyze.", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      // In Demo Mode, the Server Action returns a high-quality mock result instantly
      const result = await transcriptAuditAction({ transcript });

      if (result) {
        const auditRecord = {
          id: `local-${Date.now()}`,
          mediaType: 'transcript',
          createdAt: new Date().toISOString(),
          fullMatrixResult: result,
          summary: result.summary.keyStrengths,
          actionItems: [result.summary.areasOfImprovement],
        };

        saveAuditLocally(auditRecord);
        onResult(auditRecord);
        toast({ title: "Analysis Complete", description: "Your transcript audit is ready and saved." });
      }
    } catch (error: any) {
      console.error("Transcript Analysis Error: ", error);
      toast({ title: "Analysis Failed", description: error.message || "Unknown error occurred.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors h-full flex flex-col">
      <CardHeader>
        <CardTitle>Transcript Auditor</CardTitle>
        <CardDescription>Paste a text transcript for a full 7-indicator matrix analysis.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-1 flex flex-col">
        <Textarea
          placeholder="Paste your meeting transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="flex-1 min-h-[150px]"
          disabled={loading}
        />
        <Button
          onClick={handleAudit}
          disabled={!transcript.trim() || loading}
          className="w-full h-11"
        >
          {loading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</>
          ) : (
            <><Send className="mr-2 h-4 w-4" />Audit Transcript</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
