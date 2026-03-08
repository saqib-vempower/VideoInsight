"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Loader2 } from "lucide-react";
import { aiEmailSuggestions } from "@/ai/flows/ai-email-suggestions-flow";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export function EmailInput({ onResult }: { onResult: (res: any) => void }) {
  const [emailText, setEmailText] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!emailText.trim() || !firestore) return;
    setLoading(true);

    try {
      const result = await aiEmailSuggestions({ emailText });
      
      if (user) {
        await addDoc(collection(firestore, "users", user.uid, "emailAudits"), {
          userId: user.uid,
          emailText,
          scores: result.scores,
          issuesDetected: result.issues_detected,
          suggestions: result.suggestions,
          improvedEmail: result.improved_email,
          createdAt: new Date().toISOString(),
        });
      }

      onResult(result);
      toast({
        title: "Analysis Complete",
        description: "Your email has been successfully analyzed.",
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Something went wrong while auditing your email.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg">Email Draft</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste your email draft here..."
          className="min-h-[200px] font-body text-base resize-none focus:ring-primary"
          value={emailText}
          onChange={(e) => setEmailText(e.target.value)}
        />
        <Button 
          onClick={handleAnalyze} 
          disabled={loading || !emailText.trim()} 
          className="w-full h-12 text-lg font-semibold flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analyzing Draft...</span>
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              <span>Analyze Email</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
