
"use client";

import { useState } from "react";
import { useAuth } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PlayCircle, ShieldCheck, Lock } from "lucide-react";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !auth) return;
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Access Granted",
        description: "Successfully signed in to your communication dashboard.",
      });
    } catch (error: any) {
      toast({
        title: "Authentication Failed",
        description: "Invalid email or password. Please verify and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden bg-card/80 backdrop-blur-sm">
      <div className="h-1.5 w-full bg-primary" />
      <CardHeader className="space-y-1 pb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <ShieldCheck className="h-32 w-32 rotate-12" />
        </div>
        <CardTitle className="text-xl font-headline font-bold flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" />
          Sign In
        </CardTitle>
        <CardDescription>
          Enter your professional credentials
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Email Address</Label>
            <Input 
              id="login-email" 
              type="email" 
              placeholder="name@organization.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="h-12 border-primary/10 focus:border-primary/30 transition-all bg-background/50"
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="login-password" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Password</Label>
              <button type="button" className="text-[10px] font-bold text-primary hover:underline">Forgot password?</button>
            </div>
            <Input 
              id="login-password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="h-12 border-primary/10 focus:border-primary/30 transition-all bg-background/50"
            />
          </div>
          <Button type="submit" className="w-full h-12 mt-2 bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/20" disabled={loading}>
            {loading ? "Verifying..." : "Enter Dashboard"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
