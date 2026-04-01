"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, Video, Loader2, UploadCloud } from "lucide-react";
import { analyzeMeetingMedia } from "@/ai/flows/meeting-media-analysis-flow";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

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
      // Updated limit to 50MB
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 50MB for optimal analysis.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !firestore || !user) return;
    setLoading(true);

    try {
      const reader = new FileReader();
      const dataUriPromise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
      });
      reader.readAsDataURL(file);
      const dataUri = await dataUriPromise;

      const result = await analyzeMeetingMedia({
        mediaDataUri: dataUri,
        mediaType: type
      });

      // Save to centralized 'audits' collection
      addDoc(collection(firestore, "audits"), {
        userId: user.uid,
        userEmail: user.email,
        mediaType: type,
        fullMatrixResult: result,
        scores: {
          clarity: result.clarityAndArticulation.pronunciation.score * 2,
          productivity: result.totalOverallScore * 2,
          participation: result.toneAndEngagement.encouragingParticipation.score * 2,
          actionability: result.clarificationsAndFollowUps.providingNextSteps.score * 2,
          tone: result.toneAndEngagement.appropriateTone.score * 2,
        },
        summary: result.summary.keyStrengths,
        actionItems: [result.summary.areasOfImprovement],
        createdAt: new Date().toISOString(),
      });

      onResult({ ...result, type: 'matrix' });
      toast({
        title: "Analysis Complete",
        description: `Your ${type} recording has been analyzed against the Quality Matrix.`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "An error occurred during media analysis. The file might be too complex or the server timed out.",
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
              {type === 'audio' ? 'Analyze voice tone and content matrix.' : 'Analyze behavior and engagement matrix.'}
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
              <span className="text-xs text-muted-foreground">Supports high-res media (Max 50MB)</span>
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
              Processing Large Media...
            </>
          ) : (
            `Start Matrix Analysis`
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
