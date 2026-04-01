
"use client";

import Link from "next/link";
import { useUser, useAuth, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { doc } from "firebase/firestore";
import { History, LogOut, LayoutDashboard, Video, BarChart3, Loader2, ShieldCheck, PlayCircle, LineChart } from "lucide-react";

export function Navbar() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user || isUserLoading) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user, isUserLoading]);
  
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const isQA = profile && profile.role === 'qa';
  const isAdmin = profile && profile.role === 'admin';

  return (
    <nav className="border-b bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm animate-in fade-in slide-in-from-top duration-500">
      <Link href="/" className="flex items-center gap-2 group transition-all hover:scale-105">
        <PlayCircle className="text-primary h-6 w-6 group-hover:rotate-12 transition-transform" />
        <span className="font-headline font-bold text-xl tracking-tight text-primary transition-colors group-hover:text-primary/80">Video Insight</span>
      </Link>

      <div className="flex items-center gap-2 md:gap-4">
        {isUserLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : user ? (
          <>
            <div className="hidden lg:flex items-center gap-1">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="flex items-center gap-2 hover:bg-primary/10 hover:text-primary transition-all">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
              <Link href="/audit-dashboard">
                <Button variant="ghost" size="sm" className="flex items-center gap-2 hover:bg-primary/10 hover:text-primary transition-all">
                  <LineChart className="h-4 w-4" />
                  <span>Analytics</span>
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="ghost" size="sm" className="flex items-center gap-2 hover:bg-primary/10 hover:text-primary transition-all">
                  <History className="h-4 w-4" />
                  <span>History</span>
                </Button>
              </Link>
            </div>

            {!isProfileLoading && (isQA || isAdmin) && (
              <Link href="/qa-dashboard">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700 transition-all ml-2 font-bold animate-in fade-in zoom-in-95 duration-300"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">QA-Dashboard</span>
                </Button>
              </Link>
            )}
            
            {!isProfileLoading && isAdmin && (
              <Link href="/admin">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-700 transition-all font-bold animate-in fade-in zoom-in-95 duration-300"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
              </Link>
            )}

            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => signOut(auth)} 
              className="flex items-center gap-2 border-primary/20 hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-all ml-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </>
        ) : (
          <Link href="/login">
            <Button variant="default" className="shadow-md hover:shadow-lg transition-all hover:scale-105">Get Started</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
