'use server';
/**
 * @fileOverview AI agent for auditing meeting transcripts based on the 7-indicator quality matrix.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const TranscriptAuditInputSchema = z.object({
  transcript: z.string().describe("The full text transcript of the meeting."),
});
export type TranscriptAuditInput = z.infer<typeof TranscriptAuditInputSchema>;

const TranscriptAuditOutputSchema = z.object({
  clarityAndArticulation: z.object({
    pronunciation: AspectScoreSchema.describe("Inferred from transcript clarity."),
    pacingAndSpeed: AspectScoreSchema,
    simpleAndConciseLanguage: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  toneAndEngagement: z.object({
    audienceConnection: AspectScoreSchema,
    energyAndEnthusiasm: AspectScoreSchema,
    encouragingParticipation: AspectScoreSchema,
    interactiveContent: AspectScoreSchema,
    appropriateTone: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  confidenceAndBodyLanguage: z.object({
    posture: AspectScoreSchema.describe("Not applicable for transcript, provide neutral 3."),
    eyeContact: AspectScoreSchema.describe("Not applicable for transcript, provide neutral 3."),
    gestures: AspectScoreSchema.describe("Not applicable for transcript, provide neutral 3."),
    overallCategory: CategoryEnum,
  }),
  knowledgeAndExpertise: z.object({
    depthOfUnderstanding: AspectScoreSchema,
    clearExplanations: AspectScoreSchema,
    properQueryManagement: AspectScoreSchema,
    abilityToAnswerQuestions: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  feedbackMechanism: z.object({
    finalFeedback: AspectScoreSchema,
    timelyFollowUp: AspectScoreSchema,
    realTimeFeedback: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  clarificationsAndFollowUps: z.object({
    encouragingQuestions: AspectScoreSchema,
    providingNextSteps: AspectScoreSchema,
    clearAndConciseResponses: AspectScoreSchema,
    revisitKeyPoints: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  timing: z.object({
    timeForInteraction: AspectScoreSchema,
    joiningOnTime: AspectScoreSchema,
    endingOnTime: AspectScoreSchema,
    overallCategory: CategoryEnum,
  }),
  totalOverallScore: z.number().describe("The average score from all categories."),
  summary: z.object({
    keyStrengths: z.string().describe("Summary of the key strengths based on the transcript."),
    areasOfImprovement: z.string().describe("Summary of the key areas of improvement based on the transcript."),
  }),
});
export type TranscriptAuditOutput = z.infer<typeof TranscriptAuditOutputSchema>;

const transcriptAuditPrompt = ai.definePrompt({
  name: 'transcriptAuditPrompt',
  input: { schema: TranscriptAuditInputSchema },
  output: { schema: TranscriptAuditOutputSchema },
  prompt: `You are an expert Meeting Auditor. Analyze the provided transcript carefully based on the 7-indicator matrix.

=== QUALITY MATRIX GUIDELINES ===

1. CLARITY AND ARTICULATION: Simple sentences, concise language, pacing.
2. TONE AND ENGAGEMENT: Formal tone, vibe checks, interactive questions.
3. CONFIDENCE AND BODY LANGUAGE: Since this is a transcript, infer confidence from verbal structure.
4. KNOWLEDGE AND EXPERTISE: Speaking beyond basic points, efficient query management.
5. FEEDBACK MECHANISM: Use of polls or feedback requests.
6. CLARIFICATIONS AND FOLLOW-UPS: Welcoming environment, clear milestones.
7. TIMING: Allocation for Q&A, sticking to agenda.

Analyze the Transcript:
{{{transcript}}}`,
});

const transcriptAuditFlow = ai.defineFlow(
  {
    name: 'transcriptAuditFlow',
    inputSchema: TranscriptAuditInputSchema,
    outputSchema: TranscriptAuditOutputSchema,
  },
  async (input) => {
    const { output } = await transcriptAuditPrompt(input);
    return output!;
  }
);

/**
 * Server Action wrapper for the transcript audit flow.
 * Calling this from a client component is safe and performant.
 */
export async function transcriptAudit(input: TranscriptAuditInput): Promise<TranscriptAuditOutput> {
  return transcriptAuditFlow(input);
}
