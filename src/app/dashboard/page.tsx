"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmailInput } from "@/components/dashboard/EmailInput";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const [result, setResult] = useState(null);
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
            <h1 className="text-3xl font-headline font-bold text-primary">Meeting Analyzer</h1>
            <p className="text-muted-foreground">Paste your meeting transcript below to receive a comprehensive productivity analysis.</p>
          </div>
          {result && (
            <Button 
              variant="outline" 
              onClick={() => setResult(null)} 
              className="flex items-center gap-2 animate-in fade-in duration-300"
            >
              <Plus className="h-4 w-4" />
              New Analysis
            </Button>
          )}
        </header>

        <div className="grid grid-cols-1 gap-8">
          {!result ? (
            <EmailInput onResult={setResult} />
          ) : (
            <div id="results" className="pt-4">
              <h2 className="text-2xl font-headline font-bold mb-6 flex items-center gap-2">
                <span className="h-8 w-1 bg-primary rounded-full"></span>
                Analysis Results
              </h2>
              <ResultsDisplay result={result} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
