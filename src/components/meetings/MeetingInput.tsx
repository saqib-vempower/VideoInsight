
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, Video, Loader2, UploadCloud } from "lucide-react";
import { virtualPresentationAudit } from "@/ai/flows/virtual-presentation-audit-flow";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { collection } from "firebase/firestore";

interface MeetingInputProps {
  type: 'audio' | 'video';
  onResult: (result: any) => void;
}

export function MeetingInput({ type, onResult }: MeetingInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 50 * 1024 * 1024) { // 50MB limit
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 50MB.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !user || !firestore) return;
    setLoading(true);

    try {
      const reader = new FileReader();
      const dataUriPromise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
      reader.readAsDataURL(file);
      const dataUri = await dataUriPromise;

      const result = await virtualPresentationAudit({
        mediaDataUri: dataUri,
        mediaType: type,
      });

      // Save to root 'audits' collection using non-blocking pattern
      addDocumentNonBlocking(collection(firestore, "audits"), {
        userId: user.uid,
        userEmail: user.email,
        mediaType: type,
        scores: {
          clarity: result.clarityAndArticulation.overallCategory === "Excellent" ? 10 : 8,
          productivity: result.knowledgeAndExpertise.overallCategory === "Excellent" ? 10 : 8,
          participation: result.toneAndEngagement.overallCategory === "Excellent" ? 10 : 8,
          actionability: result.clarificationsAndFollowUps.overallCategory === "Excellent" ? 10 : 8,
          tone: result.toneAndEngagement.appropriateTone.score * 2,
        },
        fullMatrixResult: result,
        summary: result.finalSummary.keyStrengths,
        behavioralInsights: [result.finalSummary.areasOfImprovement],
        createdAt: new Date().toISOString(),
      });

      onResult({ ...result, type: 'matrix', mediaType: type });
      
      toast({
        title: "Analysis Complete",
        description: `Your ${type} audit has been stored successfully.`,
      });
    } catch (error) {
      console.error("Analysis Error: ", error);
      toast({
        title: "Analysis Failed",
        description: "An error occurred during analysis. Please try a smaller file.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            {type === 'audio' ? <Mic className="h-6 w-6 text-primary" /> : <Video className="h-6 w-6 text-primary" />}
          </div>
          <div>
            <CardTitle className="text-xl capitalize">{type} Auditor</CardTitle>
            <CardDescription>
              {type === 'audio' ? 'Vocal tone and articulation analysis.' : 'Behavioral and engagement matrix analysis.'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor={`${type}-file`} className="cursor-pointer">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 flex flex-col items-center gap-2 hover:bg-muted/50 transition-colors">
              <UploadCloud className="h-10 w-10 text-muted-foreground" />
              <span className="text-sm font-medium">
                {file ? file.name : `Click to upload ${type} file`}
              </span>
              <span className="text-xs text-muted-foreground">Standardized 50MB Upload Limit</span>
            </div>
          </Label>
          <Input 
            id={`${type}-file`} 
            type="file" 
            className="hidden" 
            accept={type === 'audio' ? "audio/*" : "video/*"}
            onChange={handleFileChange}
          />
        </div>
        <Button 
          onClick={handleAnalyze} 
          disabled={!file || loading} 
          className="w-full h-11"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Auditing Media...
            </>
          ) : (
            `Start Matrix Audit`
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
