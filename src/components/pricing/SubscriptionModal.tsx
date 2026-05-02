
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Pricing } from "./Pricing";

interface SubscriptionModalProps {
  isOpen: boolean;
  onPlanSelected: (subscriptionData: any) => void;
}

export function SubscriptionModal({ isOpen, onPlanSelected }: SubscriptionModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-headline text-center">Welcome to InboxInsight!</DialogTitle>
          <DialogDescription className="text-center text-lg">
            To continue, please select a subscription plan that best fits your needs.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-8">
          <Pricing onPlanSelected={onPlanSelected} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
