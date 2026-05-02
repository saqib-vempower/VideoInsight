
"use client";

import { useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Plan {
  name: string;
  price: string;
  priceInCents: number;
  duration: string;
  features: string[];
  cta: string;
  planId: string;
}

const plans: Plan[] = [
  {
    name: 'Free',
    price: '$0',
    priceInCents: 0,
    duration: 'Permanent',
    features: [
      'Basic AI Analysis',
      '5 Email Audits / month',
      '2 Meeting Audits / month',
      'Standard Support'
    ],
    cta: 'Select Free Plan',
    planId: 'free'
  },
  {
    name: 'Pro - 6 Months',
    price: '$30',
    priceInCents: 3000,
    duration: 'For 6 months',
    features: [
      'Advanced AI Analysis',
      'Unlimited Email Audits',
      'Unlimited Meeting Audits',
      'Priority Support',
      'Early access to new features'
    ],
    cta: 'Choose 6-Month Plan',
    planId: 'pro_6m'
  },
  {
    name: 'Pro - 1 Year',
    price: '$40',
    priceInCents: 4000,
    duration: 'For 1 year',
    features: [
      'Everything in Pro',
      'Deep-dive performance analytics',
      '15% discount over 6-month plan',
      'Dedicated Onboarding'
    ],
    cta: 'Choose 1-Year Plan',
    planId: 'pro_1y'
  }
];

interface PricingProps {
    onPlanSelected: (subscriptionData: any) => void;
}

export function Pricing({ onPlanSelected }: PricingProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);

  const handleSelectPlan = async (plan: Plan) => {
    if (!user || !firestore) {
        toast({ title: "Error", description: "You must be logged in to select a plan.", variant: "destructive" });
        return;
    }

    setIsSubmitting(plan.planId);

    try {
        const userRef = doc(firestore, "users", user.uid);
        
        const subscriptionData = {
            subscriptionPlan: plan.planId,
            subscriptionPrice: plan.priceInCents,
            subscriptionStartDate: serverTimestamp(),
        };

        await updateDoc(userRef, subscriptionData);

        toast({
            title: "Plan Selected!",
            description: `You have successfully subscribed to the ${plan.name} plan.`,
        });

        // This will trigger a re-render on the parent dashboard page
        onPlanSelected(subscriptionData);

    } catch (error) {
        console.error("Error selecting plan: ", error);
        toast({ title: "Error", description: "Could not update your subscription. Please try again.", variant: "destructive" });
    } finally {
        setIsSubmitting(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {plans.map((plan) => (
        <Card key={plan.name} className={`flex flex-col ${plan.name.includes('Year') ? 'border-primary' : ''}`}>
          <CardHeader>
            <CardTitle>{plan.name}</CardTitle>
            <CardDescription>{plan.duration}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            <p className="text-4xl font-bold">{plan.price}</p>
            <ul className="space-y-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
                className="w-full"
                onClick={() => handleSelectPlan(plan)}
                disabled={!!isSubmitting}
            >
              {isSubmitting === plan.planId && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {plan.cta}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
