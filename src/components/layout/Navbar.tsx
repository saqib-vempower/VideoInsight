"use client";

import Link from "next/link";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Mail, History, LogOut, LayoutDashboard, Video } from "lucide-react";

export function Navbar() {
  const { user } = useUser();
  const auth = useAuth();

  return (
    <nav className="border-b bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2">
        <Mail className="text-primary h-6 w-6" />
        <span className="font-headline font-bold text-xl tracking-tight text-primary">InboxInsight</span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/dashboard">
              <Button variant="ghost" className="flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span>Email Auditor</span>
              </Button>
            </Link>
            <Link href="/meetings">
              <Button variant="ghost" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                <span>Meetings</span>
              </Button>
            </Link>
            <Link href="/history">
              <Button variant="ghost" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                <span>History</span>
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => signOut(auth)} 
              className="flex items-center gap-2"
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
