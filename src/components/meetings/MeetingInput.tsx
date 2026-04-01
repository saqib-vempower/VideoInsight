
"use client;"

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, Video, Loader2, UploadCloud } from "lucide-react";
import { virtualPresentationAudit } from "@/ai/flows/virtual-presentation-audit-flow";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

interface MeetingInputProps {
  type: 'audio' | 'video';
  onResult: (result: any) => void;
}

export function MeetingInput({ type, onResult }: MeetingInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 200 * 1024 * 1024) { // 200MB limit
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 200MB.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !user) return;
    setLoading(true);

    try {
      const reader = new FileReader();
      const dataUriPromise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
      reader.readAsDataURL(file);
      const dataUri = await dataUriPromise;

      if (type === 'video') {
        const result = await virtualPresentationAudit({
          mediaDataUri: dataUri,
          userId: user.uid, // Pass the user's ID
        });
        onResult(result);
        toast({
          title: "Analysis Complete",
          description: `Your video has been analyzed successfully.`,
        });
      } else {
        // Handle audio analysis if needed
        toast({
          title: "Audio Analysis Not Implemented",
          description: "Audio analysis is not yet supported in this component.",
        });
      }
    } catch (error) {
      console.error("Analysis Error: ", error);
      toast({
        title: "Analysis Failed",
        description: "An error occurred during the analysis. This could be due to file size or a server timeout.",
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
              <span className="text-xs text-muted-foreground">Supports high-res media (Max 200MB)</span>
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
