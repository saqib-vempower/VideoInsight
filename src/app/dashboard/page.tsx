
"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmailInput } from "@/components/dashboard/EmailInput";
import { ResultsDisplay } from "@/components/dashboard/ResultsDisplay";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { useUser, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Mail, Video, History, BarChart3, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { doc } from "firebase/firestore";

export default function DashboardPage() {
  const [result, setResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("email");
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user || isUserLoading) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user, isUserLoading]);
  
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground font-medium">Synchronizing Secure Session...</p>
      </div>
    );
  }

  const handleResult = (res: any, type: 'email' | 'meeting') => {
    setResult({ ...res, _type: type });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Communication Intelligence</h1>
            <p className="text-muted-foreground">
              {result 
                ? "Review your detailed audit analysis below." 
                : "Select an audit type to begin analyzing your professional communication."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!isProfileLoading && profile?.role === 'qa' && (
              <Link href="/qa-dashboard">
                <Button variant="outline" className="flex items-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700 animate-in fade-in slide-in-from-right duration-500">
                  <BarChart3 className="h-4 w-4" />
                  QA Dashboard
                </Button>
              </Link>
            )}
            <Link href="/history">
              <Button variant="ghost" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Audit History
              </Button>
            </Link>
            {result && (
              <Button 
                variant="outline" 
                onClick={() => setResult(null)} 
                className="flex items-center gap-2 animate-in fade-in duration-300"
              >
                <Plus className="h-4 w-4" />
                New Audit
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8">
          {!result ? (
            <Tabs defaultValue="email" className="w-full" onValueChange={setActiveTab}>
              <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
                <TabsTrigger value="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Auditor
                </TabsTrigger>
                <TabsTrigger value="meeting" className="flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  Meeting Auditor
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="email" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <EmailInput onResult={(res) => handleResult(res, 'email')} />
              </TabsContent>
              
              <TabsContent value="meeting" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <MeetingInput type="audio" onResult={(res) => handleResult(res, 'meeting')} />
                  <MeetingInput type="video" onResult={(res) => handleResult(res, 'meeting')} />
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div id="results" className="pt-4 space-y-8">
              <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <span className="h-8 w-1 bg-primary rounded-full"></span>
                Audit Results
              </h2>
              {result._type === 'email' ? (
                <ResultsDisplay result={result} />
              ) : (
                <MeetingResults result={result} />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
