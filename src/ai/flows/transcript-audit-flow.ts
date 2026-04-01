'use server';
/**
 * @fileOverview AI agent for auditing text-based transcripts based on the 7-indicator matrix.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score based on the text."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const TranscriptAuditInputSchema = z.object({
  transcriptText: z.string().describe("The full text transcript to be analyzed."),
});
export type TranscriptAuditInput = z.infer<typeof TranscriptAuditInputSchema>;

const TranscriptAuditOutputSchema = z.object({
  clarityAndArticulation: z.object({
    pronunciation: AspectScoreSchema,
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
    posture: AspectScoreSchema.describe("Infer confidence markers from language."),
    eyeContact: AspectScoreSchema.describe("Infer engagement from verbal cues."),
    gestures: AspectScoreSchema.describe("Analyze verbal emphasis."),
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
  totalOverallScore: z.number().describe("The total average score from all categories."),
  summary: z.object({
    keyStrengths: z.string().describe("Summary of the key strengths."),
    areasOfImprovement: z.string().describe("Summary of the key areas of improvement."),
  }),
});
export type TranscriptAuditOutput = z.infer<typeof TranscriptAuditOutputSchema>;

const transcriptAuditPrompt = ai.definePrompt({
  name: 'transcriptAuditPrompt',
  input: { schema: TranscriptAuditInputSchema },
  output: { schema: TranscriptAuditOutputSchema },
  prompt: `You are an expert Presentation Quality Auditor. Analyze the provided TRANSCRIPT text carefully based on the following 7-indicator matrix.

=== QUALITY MATRIX GUIDELINES ===

1. CLARITY AND ARTICULATION
   - Goal: Speak clearly, maintain steady, natural rhythm. Use short, simple sentences.

2. TONE AND ENGAGEMENT
   - Goal: Ask questions for every 3 to 4 slides/minutes, engaging with audience (vibe checks, emojis, ice breaking), maintain formal tone.

3. CONFIDENCE AND BODY LANGUAGE
   - Goal: Infer "Confidence Markers" from text. Look for filler words (um, ah), assertive vs passive voice, and verbal emphasis.

4. KNOWLEDGE AND EXPERTISE
   - Goal: Speaking beyond slides, don't read directly. Manage chat queries efficiently. Summarize takeaways.

5. FEEDBACK MECHANISM
   - Goal: Mention of polls, feedback forms, or asking for real-time input.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Goal: Encouraging questions, providing next steps/milestones, clear progress updates. Recap key points.

7. TIMING
   - Goal: Allocate time for Q&A, sticking to schedule/agenda.

=== SCORING GUIDE ===
5 - Excellent
4 - Good
3 - Average
2 - Below Average
1 - Poor

Transcript Text:
{{{transcriptText}}}`,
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

export async function auditTranscript(input: TranscriptAuditInput): Promise<TranscriptAuditOutput> {
  return transcriptAuditFlow(input);
}