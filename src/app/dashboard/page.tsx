
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { MeetingInput } from "@/components/meetings/MeetingInput";
import { TranscriptInput } from "@/components/meetings/TranscriptInput";
import { MeetingResults } from "@/components/meetings/MeetingResults";
import { TranscriptResults } from "@/components/meetings/TranscriptResults";
import { useUser, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, History, BarChart3, Loader2, ShieldCheck, ArrowRight, LineChart } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { doc } from "firebase/firestore";
import { SubscriptionModal } from "@/components/pricing/SubscriptionModal";

export default function DashboardPage() {
  const [result, setResult] = useState<any>(null);
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user || isUserLoading) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user, isUserLoading]);
  
  const { data: profile, isLoading: isProfileLoading, forceUpdate: forceProfileUpdate } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!isProfileLoading && profile) {
        if (profile.role === 'user' && !profile.subscriptionPlan) {
            setShowSubscriptionModal(true);
        }
    }
  }, [profile, isProfileLoading]);

  if (isUserLoading || !user || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground font-medium">Synchronizing Secure Session...</p>
      </div>
    );
  }

  const handleResult = (res: any) => {
    setResult(res);
  };

  const handlePlanSelection = () => {
    forceProfileUpdate();
    setShowSubscriptionModal(false);
  };

  const isQAOrAdmin = profile && (profile.role === 'qa' || profile.role === 'admin');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <SubscriptionModal 
        isOpen={showSubscriptionModal}
        onPlanSelected={handlePlanSelection}
      />

      <main className={`flex-1 container mx-auto px-6 py-8 space-y-8 ${showSubscriptionModal ? 'blur-sm' : ''}`}>
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold text-primary">Intelligence Hub</h1>
            <p className="text-muted-foreground">
              {result 
                ? "Review your detailed audit report below." 
                : "Select an audit method to begin your AI analysis."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isProfileLoading && isQAOrAdmin && (
              <Link href="/qa-dashboard">
                <Button variant="outline" className="flex items-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700 animate-in fade-in slide-in-from-right duration-500">
                  <BarChart3 className="h-4 w-4" />
                  QA Dashboard
                </Button>
              </Link>
            )}
            <Link href="/audit-dashboard">
              <Button variant="secondary" className="flex items-center gap-2 shadow-sm">
                <LineChart className="h-4 w-4" />
                Audit Analytics
              </Button>
            </Link>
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
                New Analysis
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8">
          {!result ? (
            <>
              {!isProfileLoading && isQAOrAdmin && (
                <Card className="border-emerald-200 bg-emerald-50/30 overflow-hidden shadow-sm animate-in fade-in zoom-in-95 duration-500">
                  <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg text-emerald-700">
                        <ShieldCheck className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <CardTitle className="text-emerald-900 text-lg font-headline">Auditor Portal Access</CardTitle>
                        <CardDescription className="text-emerald-800/70">
                          Organizational oversight active. Monitor global pass rates and behavioral trends.
                        </CardDescription>
                      </div>
                    </div>
                    <Link href="/qa-dashboard">
                      <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center gap-2 w-full md:w-auto">
                        Go to QA Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </CardHeader>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <MeetingInput type="audio" onResult={handleResult} />
                <MeetingInput type="video" onResult={handleResult} />
                <TranscriptInput onResult={handleResult} />
              </div>
            </>
          ) : (
            <div id="results" className="pt-4 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                  <span className="h-8 w-1 bg-primary rounded-full"></span>
                  Analysis Results
                </h2>
                <Link href="/audit-dashboard">
                   <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
                     View All Analytics <ArrowRight className="ml-2 h-4 w-4" />
                   </Button>
                </Link>
              </div>
              {result.type === 'transcript' ? (
                <TranscriptResults result={result} />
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
