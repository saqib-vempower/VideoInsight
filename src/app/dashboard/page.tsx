"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmailInput } from "@/components/dashboard/EmailInput";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const [result, setResult] = useState(null);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-headline font-bold text-primary">Email Auditor</h1>
          <p className="text-muted-foreground">Paste your draft below to receive a comprehensive quality analysis.</p>
        </header>

        <div className="grid grid-cols-1 gap-8">
          <EmailInput onResult={setResult} />
          {result && (
            <div id="results" className="pt-8">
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