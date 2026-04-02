'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send } from "lucide-react";
import { auditTranscript } from "@/ai/flows/transcript-audit-flow";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

interface TranscriptInputProps {
  onResult: (result: any) => void;
}

export function TranscriptInput({ onResult }: TranscriptInputProps) {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleAudit = async () => {
    if (!transcript.trim() || !firestore || !user) {
      toast({ title: "Cannot Proceed", description: "You must be logged in and provide a transcript.", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      const result = await auditTranscript({ transcriptText: transcript });

      if (result) {
        const auditData = {
          userId: user.uid,
          userEmail: user.email,
          mediaType: 'transcript',
          createdAt: new Date().toISOString(),
          fullMatrixResult: result,
          scores: {
            clarity: result.clarityAndArticulation.score * 2,
            productivity: result.totalOverallScore * 2,
            participation: result.toneAndEngagement.score * 2,
            actionability: result.knowledgeAndExpertise.score * 2,
            tone: result.confidenceAndBodyLanguage.score * 2,
          },
          // Corrected property access based on the AI flow's source code
          summary: result.summary.keyStrengths,
          actionItems: [result.summary.areasOfImprovement],
        };

        const docRef = await addDoc(collection(firestore, "audits"), auditData);

        onResult({ ...auditData, id: docRef.id });

        toast({ title: "Analysis Complete & Saved", description: "Your transcript audit has been saved." });
      } else {
        throw new Error("AI analysis failed to produce a result.");
      }
    } catch (error: any) {
      const errorMessage = error.message || "An unknown error occurred.";
      console.error("Full Analysis Error: ", error);
      toast({ title: "Analysis Failed", description: `Error: ${errorMessage}`, variant: "destructive" });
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
        <Button
          onClick={handleAudit}
          disabled={!transcript.trim() || loading}
          className="w-full h-11"
        >
          {loading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing Text...</>
          ) : (
            <><Send className="mr-2 h-4 w-4" />Start Transcript Audit</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
