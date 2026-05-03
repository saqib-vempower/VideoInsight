
"use client";

import { useState } from "react";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, Lock, UserPlus, Mail, User } from "lucide-react";

export function AuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !auth || !firestore) return;
    if (isSignUp && !name) {
      toast({
        title: "Information Missing",
        description: "Please enter your full name to create an account.",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign Up Flow
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Update Auth Profile
        await updateProfile(user, { displayName: name });
        
        // Create Firestore User Document (Non-blocking)
        const userRef = doc(firestore, "users", user.uid);
        setDocumentNonBlocking(userRef, {
          id: user.uid,
          email: user.email,
          name: name,
          role: "user",
          subscriptionPlan: "free",
          createdAt: new Date().toISOString(),
        }, { merge: true });

        toast({
          title: "Account Created",
          description: `Welcome to Video Insight, ${name}! Your profile has been initialized.`,
        });
      } else {
        // Sign In Flow
        await signInWithEmailAndPassword(auth, email, password);
        toast({
          title: "Access Granted",
          description: "Successfully signed in to your communication dashboard.",
        });
      }
    } catch (error: any) {
      console.error("Auth Error:", error);
      let message = "An error occurred during authentication.";
      
      // Map Firebase error codes to user-friendly messages
      if (error.code === "auth/email-already-in-use") message = "This email is already registered.";
      if (error.code === "auth/weak-password") message = "Password should be at least 6 characters.";
      if (error.code === "auth/wrong-password") message = "Incorrect password.";
      if (error.code === "auth/user-not-found") message = "No account found with this email.";
      if (error.code === "auth/invalid-email") message = "Please enter a valid email address.";
      if (error.code === "auth/invalid-credential") message = "Invalid email or password. Please try again.";
      
      toast({
        title: "Authentication Failed",
        description: message,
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
          {isSignUp ? <UserPlus className="h-4 w-4 text-primary" /> : <Lock className="h-4 w-4 text-primary" />}
          {isSignUp ? "Create Account" : "Sign In"}
        </CardTitle>
        <CardDescription>
          {isSignUp ? "Join Video Insight to start auditing your presence" : "Enter your professional credentials"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <Label htmlFor="signup-name" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="signup-name" 
                  type="text" 
                  placeholder="Jane Doe" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  className="h-12 pl-10 border-primary/10 focus:border-primary/30 transition-all bg-background/50"
                />
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="auth-email" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                id="auth-email" 
                type="email" 
                placeholder="name@organization.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="h-12 pl-10 border-primary/10 focus:border-primary/30 transition-all bg-background/50"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="auth-password" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Password</Label>
              {!isSignUp && (
                <button type="button" className="text-[10px] font-bold text-primary hover:underline">Forgot password?</button>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                id="auth-password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="h-12 pl-10 border-primary/10 focus:border-primary/30 transition-all bg-background/50"
              />
            </div>
          </div>
          
          <Button type="submit" className="w-full h-12 mt-2 bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/20" disabled={loading}>
            {loading ? "Processing..." : isSignUp ? "Create Account" : "Enter Dashboard"}
          </Button>
          
          <div className="pt-4 text-center">
            <button 
              type="button" 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
