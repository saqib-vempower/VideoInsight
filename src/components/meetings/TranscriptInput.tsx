
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Loader2, Send } from "lucide-react";
import { auditTranscript } from "@/ai/flows/transcript-audit-flow";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

interface TranscriptInputProps {
  onResult: (result: any) => void;
}

export function TranscriptInput({ onResult }: TranscriptInputProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!text.trim() || !firestore || !user) return;
    setLoading(true);

    try {
      const result = await auditTranscript({ transcriptText: text });

      // Save to centralized 'audits' collection using non-blocking pattern
      addDocumentNonBlocking(collection(firestore, "audits"), {
        userId: user.uid,
        userEmail: user.email,
        mediaType: 'transcript',
        scores: {
          clarity: result.clarityAndArticulation.overallCategory === "Excellent" ? 10 : 7,
          productivity: result.knowledgeAndExpertise.overallCategory === "Excellent" ? 10 : 7,
          participation: result.toneAndEngagement.overallCategory === "Excellent" ? 10 : 7,
          actionability: result.clarificationsAndFollowUps.overallCategory === "Excellent" ? 10 : 7,
          tone: result.toneAndEngagement.appropriateTone.score * 2,
        },
        fullMatrixResult: result,
        summary: result.summary.keyStrengths,
        behavioralInsights: [result.summary.areasOfImprovement],
        transcriptText: text,
        createdAt: new Date().toISOString(),
      });

      onResult({ ...result, type: 'transcript' });
      toast({
        title: "Audit Complete",
        description: "The transcript audit has been recorded.",
      });
    } catch (error) {
      toast({
        title: "Audit Failed",
        description: "An error occurred during transcript analysis.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Transcript Auditor</CardTitle>
            <CardDescription>
              Linguistic audit based on the 7-indicator matrix.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste presentation transcript here..."
          className="min-h-[200px] font-body text-sm resize-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button 
          onClick={handleAnalyze} 
          disabled={!text.trim() || loading} 
          className="w-full h-11"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing Text...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Start Transcript Audit
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
