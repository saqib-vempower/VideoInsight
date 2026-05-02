
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface IssueReportFormProps {
  onIssueReported: () => void;
  closeDialog: () => void;
}

export function IssueReportForm({ onIssueReported, closeDialog }: IssueReportFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category || !user || !firestore) {
      toast({
        title: "Missing Information",
        description: "Please fill out all fields before submitting.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, "issues"), {
        title,
        description,
        category,
        status: "open",
        reportedBy: user.uid,
        reportedByEmail: user.email,
        createdAt: serverTimestamp(),
      });
      
      toast({
        title: "Issue Reported",
        description: "Your process issue has been successfully reported.",
      });
      
      onIssueReported();
      closeDialog();

    } catch (error) {
      console.error("Error reporting issue: ", error);
      toast({
        title: "Error",
        description: "There was a problem reporting the issue. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">Issue Title</label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Agents not using standard disclaimers"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="category" className="text-sm font-medium">Category</label>
        <Select onValueChange={setCategory} value={category}>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compliance">Compliance</SelectItem>
            <SelectItem value="communication">Communication</SelectItem>
            <SelectItem value="process">Process</SelectItem>
            <SelectItem value="tooling">Tooling</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">Detailed Description</label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide a detailed description of the issue and any recommendations."
          rows={5}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={closeDialog}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Report
        </Button>
      </div>
    </form>
  );
}
