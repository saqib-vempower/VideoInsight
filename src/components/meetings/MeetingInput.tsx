'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, Video, Loader2, UploadCloud } from "lucide-react";
import { virtualPresentationAudit } from "@/ai/flows/virtual-presentation-audit-flow";
import { audioAudit } from "@/ai/flows/audio-audit-flow";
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
      if (selectedFile.size > 50 * 1024 * 1024) { // 50MB limit
        toast({ title: "File too large", description: "Please upload a file smaller than 50MB.", variant: "destructive" });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !firestore || !user) {
      toast({ title: "Cannot Proceed", description: "You must be logged in and select a file.", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      const reader = new FileReader();
      const dataUriPromise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
      reader.readAsDataURL(file);
      const dataUri = await dataUriPromise;

      let result: any;
      let auditData: any;

      if (type === 'video') {
        result = await virtualPresentationAudit({ mediaDataUri: dataUri });
      } else if (type === 'audio') {
        result = await audioAudit({ mediaDataUri: dataUri });
      }

      if (result) {
        auditData = {
          userId: user.uid,
          userEmail: user.email,
          mediaType: type,
          createdAt: new Date().toISOString(),
          fullMatrixResult: result,
          summary: result.finalSummary?.keyStrengths || result.summary?.keyStrengths,
          actionItems: [result.finalSummary?.areasOfImprovement || result.summary?.areasOfImprovement],
        };
        
        const docRef = await addDoc(collection(firestore, "audits"), auditData);
        onResult({ ...auditData, id: docRef.id });
        toast({ title: "Analysis Complete & Saved", description: `Your ${type} audit has been saved to root collections.` });
      } else {
        throw new Error("AI analysis failed to produce a result.");
      }
    } catch (error: any) {
      console.error("Full Analysis Error: ", error);
      toast({ title: "Analysis Failed", description: error.message || "An unknown error occurred.", variant: "destructive" });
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
              {type === 'audio' ? 'Vocal tone and engagement matrix.' : 'Visual behavior and presence matrix.'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor={`${type}-file`} className="cursor-pointer">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 flex flex-col items-center gap-2 hover:bg-muted/50 transition-colors">
              <UploadCloud className="h-10 w-10 text-muted-foreground" />
              <span className="text-sm font-medium">{file ? file.name : `Click to upload ${type} file`}</span>
              <span className="text-xs text-muted-foreground">Supports media up to 50MB</span>
            </div>
          </Label>
          <Input id={`${type}-file`} type="file" className="hidden" accept={type === 'audio' ? "audio/*" : "video/*"} onChange={handleFileChange} />
        </div>
        <Button onClick={handleAnalyze} disabled={!file || loading} className="w-full h-11">
          {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</>) : (`Start Matrix Analysis`)}
        </Button>
      </CardContent>
    </Card>
  );
}
