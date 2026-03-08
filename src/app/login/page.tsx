"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Mail, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/30 p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center gap-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary">
              <ChevronLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Mail className="text-primary h-10 w-10" />
            <span className="font-headline font-bold text-3xl tracking-tight text-primary">InboxInsight</span>
          </div>
        </div>
        
        <AuthForm />
        
        <p className="text-center text-sm text-muted-foreground">
          Secure authentication powered by Firebase.
        </p>
      </div>
    </div>
  );
}
