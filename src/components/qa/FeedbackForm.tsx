
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Save, Loader2, AlertCircle, Sparkles, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface FeedbackFormProps {
  auditId: string;
  userId: string;
  type: 'email' | 'meeting';
  existingFeedback?: any;
}

export function FeedbackForm({ auditId, userId, type, existingFeedback }: FeedbackFormProps) {
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  // Form State
  const [isFatal, setIsFatal] = useState(existingFeedback?.isFatalError || false);
  const [fatalReason, setFatalReason] = useState(existingFeedback?.fatalErrorReason || "");
  const [scores, setScores] = useState(existingFeedback?.scores || (type === 'email' ? {
    greeting: 5, grammar: 5, tone: 5, clarity: 5, compliance: 5, closing: 5
  } : {
    agendaClarity: 5, communicationSkills: 5, listeningAbility: 5, actionItems: 5, professionalBehavior: 5
  }));
  const [strengths, setStrengths] = useState(existingFeedback?.strengths?.join(", ") || "");
  const [improvements, setImprovements] = useState(existingFeedback?.improvements?.join(", ") || "");
  const [coaching, setCoaching] = useState(existingFeedback?.coachingRecommendation || "");

  const handleScoreChange = (param: string, val: string) => {
    const num = Math.min(5, Math.max(0, parseInt(val) || 0));
    setScores({ ...scores, [param]: num });
  };

  const handleSaveFeedback = async () => {
    if (!user || !firestore) return;
    setLoading(true);

    try {
      const collectionName = type === 'email' ? 'emailAudits' : 'meetingAudits';
      const auditRef = doc(firestore, "users", userId, collectionName, auditId);

      // Calculate total status
      const totalScore = Object.values(scores).reduce((a: any, b: any) => a + b, 0) as number;
      const maxScore = Object.keys(scores).length * 5;
      const percentage = Math.round((totalScore / maxScore) * 100);
      const status = (isFatal || percentage < 70) ? 'fail' : 'pass';

      await updateDoc(auditRef, {
        qaAudit: {
          scores,
          isFatalError: isFatal,
          fatalErrorReason: isFatal ? fatalReason : "",
          strengths: strengths.split(",").map(s => s.trim()).filter(Boolean),
          improvements: improvements.split(",").map(i => i.trim()).filter(Boolean),
          coachingRecommendation: coaching.trim(),
          status,
          totalScore,
          maxScore,
          percentage,
          auditedBy: user.uid,
          updatedAt: new Date().toISOString()
        }
      });

      toast({
        title: "Audit Finalized",
        description: `Score: ${totalScore}/${maxScore} (${percentage}%). Result: ${status.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Could not record audit results.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-emerald-200 shadow-lg">
      <CardHeader className="bg-emerald-50/50 pb-6">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-headline flex items-center gap-2 text-emerald-800">
              <Sparkles className="h-5 w-5" />
              QA Evaluation Scorecard
            </CardTitle>
            <CardDescription>Evaluate using organizational standards.</CardDescription>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm">
            <Label htmlFor="fatal" className="text-xs font-bold text-red-600">FATAL ERROR</Label>
            <Switch id="fatal" checked={isFatal} onCheckedChange={setIsFatal} className="data-[state=checked]:bg-red-600" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6 space-y-8">
        {isFatal && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg animate-in slide-in-from-top-2">
            <Label className="text-red-700 text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4" /> Fatal Reason
            </Label>
            <Input 
              placeholder="E.g., Shared PII, Rude Language, Policy Violation" 
              value={fatalReason}
              onChange={(e) => setFatalReason(e.target.value)}
              className="bg-white border-red-200"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground border-b pb-2">Audit Parameters (0-5)</h4>
            <div className="grid grid-cols-1 gap-3">
              {Object.entries(scores).map(([param, value]) => (
                <div key={param} className="flex items-center justify-between p-2 bg-muted/30 rounded-md border">
                  <Label className="capitalize text-sm font-medium">{param.replace(/([A-Z])/g, ' $1')}</Label>
                  <Input 
                    type="number" 
                    value={value as number} 
                    onChange={(e) => handleScoreChange(param, e.target.value)}
                    className="w-16 h-8 text-center font-bold"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground border-b pb-2">Qualitative Feedback</h4>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-emerald-600">✔ Strengths (comma separated)</Label>
                <Textarea 
                  placeholder="Clear communication, Professional tone..." 
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  className="min-h-[60px] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-amber-600">⚠ Improvements (comma separated)</Label>
                <Textarea 
                  placeholder="Add clear action items, Improve closing..." 
                  value={improvements}
                  onChange={(e) => setImprovements(e.target.value)}
                  className="min-h-[60px] text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 space-y-2">
          <Label className="text-primary text-xs font-bold uppercase flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> Coaching Recommendation
          </Label>
          <Textarea 
            placeholder="Suggest specific training if mistakes are repeated..." 
            value={coaching}
            onChange={(e) => setCoaching(e.target.value)}
            className="bg-white border-primary/20 text-sm"
          />
        </div>

        <Button 
          onClick={handleSaveFeedback} 
          disabled={loading || (isFatal && !fatalReason)}
          className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-lg font-bold shadow-md"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2" />}
          Finalize Audit & Record Scorecard
        </Button>
      </CardContent>
    </Card>
  );
}
