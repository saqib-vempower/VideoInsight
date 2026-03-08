
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Save, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FeedbackFormProps {
  auditId: string;
  userId: string;
  type: 'email' | 'meeting';
  existingFeedback?: {
    comment: string;
    qaUserId: string;
    updatedAt: string;
  };
}

export function FeedbackForm({ auditId, userId, type, existingFeedback }: FeedbackFormProps) {
  const [comment, setComment] = useState(existingFeedback?.comment || "");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleSaveFeedback = async () => {
    if (!user || !firestore || !comment.trim()) return;
    setLoading(true);

    try {
      const collectionName = type === 'email' ? 'emailAudits' : 'meetingAudits';
      const auditRef = doc(firestore, "users", userId, collectionName, auditId);

      await updateDoc(auditRef, {
        qaFeedback: {
          comment: comment.trim(),
          qaUserId: user.uid,
          updatedAt: new Date().toISOString()
        }
      });

      toast({
        title: "Feedback Saved",
        description: "Your quality review has been successfully recorded.",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Could not save feedback. Please check permissions.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-emerald-200 bg-emerald-50/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-headline flex items-center gap-2 text-emerald-700">
          <MessageSquare className="h-4 w-4" />
          QA Feedback Section
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Enter constructive quality feedback for the agent..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="bg-white border-emerald-100 min-h-[100px] text-sm focus:ring-emerald-500"
        />
        <Button 
          onClick={handleSaveFeedback} 
          disabled={loading || !comment.trim()}
          size="sm"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {existingFeedback ? "Update Review" : "Save Quality Review"}
        </Button>
      </CardContent>
    </Card>
  );
}
