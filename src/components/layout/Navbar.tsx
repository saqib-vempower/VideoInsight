
"use client";

import Link from "next/link";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Loader2, PlayCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <nav className="border-b bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <Link href="/" className="flex items-center gap-2 group transition-all hover:scale-105">
        <PlayCircle className="text-primary h-6 w-6 group-hover:rotate-12 transition-transform" />
        <span className="font-headline font-bold text-xl tracking-tight text-primary">Video Insight</span>
      </Link>

      <div className="flex items-center gap-4">
        {isUserLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : user ? (
          <>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
            </Link>

            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSignOut} 
              className="flex items-center gap-2 border-primary/20 hover:bg-destructive hover:text-destructive-foreground transition-all"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </>
        ) : (
          <Link href="/login">
            <Button variant="default">Get Started</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
