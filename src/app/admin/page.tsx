
"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ShieldCheck, Users, BarChart3, DollarSign } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
        router.push("/login");
    }
    if (!isProfileLoading && profile && profile.role !== 'admin') {
        router.push("/dashboard");
    }
  }, [user, isUserLoading, profile, isProfileLoading, router]);

  const allUsersQuery = useMemoFirebase(() => {
    if (!firestore || !profile || profile.role !== 'admin') return null;
    return query(collection(firestore, "users"), orderBy("createdAt", "desc"), limit(100));
  }, [firestore, profile]);

  const { data: allUsers, isLoading: usersLoading } = useCollection(allUsersQuery);

  if (isUserLoading || isProfileLoading || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

    if (profile.role !== 'admin') {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <p>You are not authorized to view this page.</p>
                </div>
            </div>
        );
    }


  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
             <div className="flex items-center gap-2 text-red-600 font-bold uppercase tracking-widest text-xs">
              <ShieldCheck className="h-4 w-4" />
              Administrator Access
            </div>
            <h1 className="text-4xl font-headline font-black text-primary">Site Administration</h1>
            <p className="text-muted-foreground max-w-2xl">Oversee user activity, manage subscriptions, and monitor overall application health.</p>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{usersLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : allUsers?.length || 0}</div>
                    <p className="text-xs text-muted-foreground">all registered users</p>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage all users in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="divide-y">
                  {usersLoading ? (
                      <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
                  ) : (
                    allUsers?.map(u => (
                        <div key={u.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div>
                                <p className="font-bold text-sm">{u.email}</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Joined {u.createdAt ? format(new Date(u.createdAt), 'MMM yyyy') : 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex gap-4 items-center">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase text-muted-foreground">Role</p>
                                    <p className="font-medium text-sm">{u.role}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase text-muted-foreground">Subscription</p>
                                    <p className="font-medium text-sm">{u.subscriptionPlan || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    ))
                  )}
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
