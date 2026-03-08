"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Loader2 } from "lucide-react";
import { analyzeMeeting } from "@/ai/flows/meeting-analysis-flow";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export function EmailInput({ onResult }: { onResult: (res: any) => void }) {
  const [transcriptText, setTranscriptText] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!transcriptText.trim() || !firestore) return;
    setLoading(true);

    try {
      const result = await analyzeMeeting({ transcriptText });
      
      if (user) {
        // Keeping collection name as emailAudits for compatibility with existing backend.json unless requested otherwise
        await addDoc(collection(firestore, "users", user.uid, "emailAudits"), {
          userId: user.uid,
          emailText: transcriptText, // mapping to existing schema
          scores: result.scores,
          issuesDetected: result.issues_detected,
          suggestions: result.suggestions,
          improvedEmail: result.improved_summary, // mapping to existing schema
          createdAt: new Date().toISOString(),
        });
      }

      onResult(result);
      toast({
        title: "Analysis Complete",
        description: "Your meeting transcript has been successfully analyzed.",
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Something went wrong while auditing your meeting transcript.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg">Meeting Transcript</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste your meeting transcript here..."
          className="min-h-[250px] font-body text-base resize-none focus:ring-primary"
          value={transcriptText}
          onChange={(e) => setTranscriptText(e.target.value)}
        />
        <Button 
          onClick={handleAnalyze} 
          disabled={loading || !transcriptText.trim()} 
          className="w-full h-12 text-lg font-semibold flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analyzing Transcript...</span>
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              <span>Analyze Meeting</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
