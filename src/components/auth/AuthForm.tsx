
"use client";

import { useState } from "react";
import { useAuth, useFirestore } from "@/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Mail, ShieldCheck, User, Hammer } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "qa" | "admin">("user");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const handleAuth = async (mode: 'login' | 'signup') => {
    if (!email || !password || !auth || !firestore) return;
    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const userRef = doc(firestore, "users", user.uid);
        const userData = {
          id: user.uid,
          email: user.email,
          role: role,
          createdAt: new Date().toISOString(),
        };

        setDoc(userRef, userData).catch(async (error) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: userRef.path,
            operation: 'create',
            requestResourceData: userData,
          }));
        });

        toast({
          title: "Account Created",
          description: `Welcome to InboxInsight as a ${role}!`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Authentication Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl border-t-4 border-t-primary overflow-hidden">
      <CardHeader className="space-y-1 bg-muted/30 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Mail className="h-24 w-24 rotate-12" />
        </div>
        <CardTitle className="text-2xl font-headline text-center font-bold">InboxInsight Portal</CardTitle>
        <CardDescription className="text-center">
          Secure access for all communication auditors
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Tabs defaultValue="login" className="grid w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1">
            <TabsTrigger value="login" className="data-[state=active]:shadow-md">Login</TabsTrigger>
            <TabsTrigger value="signup" className="data-[state=active]:shadow-md">New Account</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login" className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <form onSubmit={(e) => { e.preventDefault(); handleAuth('login'); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email Address</Label>
                <Input 
                  id="login-email" 
                  type="email" 
                  placeholder="name@company.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input 
                  id="login-password" 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? "Authenticating..." : "Sign In to Dashboard"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <form onSubmit={(e) => { e.preventDefault(); handleAuth('signup'); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-email">Work Email</Label>
                <Input 
                  id="signup-email" 
                  type="email" 
                  placeholder="name@company.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Create Password</Label>
                <Input 
                  id="signup-password" 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>

              <div className="space-y-3 pt-2">
                <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Select Your Role</Label>
                <RadioGroup value={role} onValueChange={(v: any) => setRole(v)} className="grid grid-cols-1 gap-2">
                  <div className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer ${role === 'user' ? 'bg-primary/5 border-primary shadow-sm' : 'hover:bg-muted'}`} onClick={() => setRole('user')}>
                    <RadioGroupItem value="user" id="role-user" />
                    <Label htmlFor="role-user" className="flex items-center gap-2 cursor-pointer">
                      <User className="h-4 w-4 text-primary" />
                      <div>
                        <p className="font-bold">Standard User</p>
                        <p className="text-[10px] text-muted-foreground">Audit your own emails and meetings.</p>
                      </div>
                    </Label>
                  </div>
                  <div className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer ${role === 'qa' ? 'bg-emerald-50 border-emerald-500 shadow-sm' : 'hover:bg-muted'}`} onClick={() => setRole('qa')}>
                    <RadioGroupItem value="qa" id="role-qa" />
                    <Label htmlFor="role-qa" className="flex items-center gap-2 cursor-pointer">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <div>
                        <p className="font-bold">QA Member</p>
                        <p className="text-[10px] text-muted-foreground">Review global audits and provide feedback.</p>
                      </div>
                    </Label>
                  </div>
                  <div className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer ${role === 'admin' ? 'bg-amber-50 border-amber-500 shadow-sm' : 'hover:bg-muted'}`} onClick={() => setRole('admin')}>
                    <RadioGroupItem value="admin" id="role-admin" />
                    <Label htmlFor="role-admin" className="flex items-center gap-2 cursor-pointer">
                      <Hammer className="h-4 w-4 text-amber-600" />
                      <div>
                        <p className="font-bold">Administrator</p>
                        <p className="text-[10px] text-muted-foreground">Full system control and user management.</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? "Creating Profile..." : "Initialize Account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
