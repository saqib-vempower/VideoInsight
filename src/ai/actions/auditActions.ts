'use server';

import { run } from "@genkit-ai/core";
import { transcriptAuditFlow } from "@/ai/flows/transcript-audit-flow";

/**
 * This is a Server Action that securely executes the transcript audit flow on the server.
 * Client components can call this function directly, and Next.js handles the network communication.
 * @param transcript The transcript text to be audited.
 * @returns The result of the audit flow.
 */
export async function auditTranscriptAction(transcript: string) {
  console.log("Server Action: Running transcript audit flow...");

  if (!transcript.trim()) {
    throw new Error("Transcript cannot be empty.");
  }

  try {
    // The 'run' function from Genkit executes the flow on the server.
    // The second argument is the input payload for the flow.
    const flowResult = await run(transcriptAuditFlow, transcript);
    return flowResult;
  } catch (error) {
    console.error("Error executing transcript audit flow:", error);
    // Re-throwing a generic error to avoid leaking sensitive details to the client.
    throw new Error("An unexpected error occurred during the analysis.");
  }
}
