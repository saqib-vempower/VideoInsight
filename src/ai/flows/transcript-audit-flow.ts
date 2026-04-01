'use server';
/**
 * @fileOverview AI agent for auditing text-based transcripts based on a 7-indicator quality matrix.
 * 
 * - auditTranscript - Analyzes transcript text to provide structured scores, justifications, 
 *   and summaries based on Articulation, Engagement, Body Language, Expertise, Feedback, 
 *   Follow-ups, and Timing.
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
    keyStrengths: z.string().describe("Summary of the key strengths of the speaker."),
    areasOfImprovement: z.string().describe("Summary of the key areas of improvement."),
  }),
});
export type TranscriptAuditOutput = z.infer<typeof TranscriptAuditOutputSchema>;

const transcriptAuditPrompt = ai.definePrompt({
  name: 'transcriptAuditPrompt',
  input: { schema: TranscriptAuditInputSchema },
  output: { schema: TranscriptAuditOutputSchema },
  prompt: `You are an expert Presentation Quality Auditor. Analyze the provided TRANSCRIPT text carefully based on the following matrix.

=== VIRTUAL PRESENTATION QUALITY MATRIX ===

1. CLARITY AND ARTICULATION
   - Aspects: Pronunciation (inferred from clarity of text), Pacing and Speed (inferred from sentence length and structure), Simple and Concise Language.

2. TONE AND ENGAGEMENT
   - Aspects: Audience Connection, Energy and Enthusiasm, Encouraging Participation, Interactive Content, Appropriate Tone.
   - Look for: Questions asked to audience, ice breakers, vibe checks, formal/professional language.

3. CONFIDENCE AND BODY LANGUAGE
   - In a transcript, analyze "Confidence Markers" in speech. Look for filler words (um, ah), assertive vs passive voice, and verbal emphasis.

4. KNOWLEDGE AND EXPERTISE
   - Aspects: Depth of Understanding, Clear Explanations, Query Management, Ability to Answer Questions.
   - Look for: Speaking beyond slides, summarizing takeaways, managing queries.

5. FEEDBACK MECHANISM
   - Aspects: Final Feedback, Timely Follow-Up, Real-Time Feedback.
   - Look for: Mention of polls, feedback forms, or asking for real-time input.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Aspects: Encouraging Questions, Providing Next Steps, Concise Responses, Revisit Key Points.

7. TIMING
   - Aspects: Time for Interaction, Joining on Time, Ending on Time.
   - Infer from timestamps if available, or from mentions of starting/ending.

=== SCORING GUIDE ===
5 - Excellent: Fully meets criteria.
4 - Good: Mostly meets criteria.
3 - Average: Partially meets criteria.
2 - Below Avg: Struggles to meet criteria.
1 - Poor: Does not meet criteria.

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
