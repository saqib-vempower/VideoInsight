
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { Button } from "@/components/ui/button";
import { Plus, Video, Mic } from "lucide-react";

export default function MeetingsPage() {
  const [result, setResult] = useState<any>(null);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Meeting Quality Auditor</h1>
            <p className="text-muted-foreground">Upload meeting recordings (audio/video) for behavioral and content analysis.</p>
          </div>
          {result && (
            <Button 
              variant="outline" 
              onClick={() => setResult(null)} 
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              New Analysis
            </Button>
          )}
        </header>

        {!result ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <MeetingInput type="audio" onResult={setResult} />
            <MeetingInput type="video" onResult={setResult} />
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <MeetingResults result={result} />
          </div>
        )}
      </main>
    </div>
  );
}
