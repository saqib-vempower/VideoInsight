'use server';
/**
 * @fileOverview AI agent for auditing presentations from media (video/audio) based on a 7-indicator quality matrix.
 * 
 * - mediaPresentationAudit - Analyzes audio or video media to provide structured scores, justifications, 
 *   and summaries based on Articulation, Engagement, Body Language/Tone, Expertise, Feedback, 
 *   Follow-ups, and Timing.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const MediaPresentationAuditInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio or video as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  mediaType: z.enum(['audio', 'video']).describe("The type of media being analyzed."),
});
export type MediaPresentationAuditInput = z.infer<typeof MediaPresentationAuditInputSchema>;

const MediaPresentationAuditOutputSchema = z.object({
  clarityAndArticulation: z.object({
    pronunciation: AspectScoreSchema,
    pacingAndSpeed: AspectScoreSchema,
    simpleAndConciseLanguage: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  toneAndEngagement: z.object({
    audienceConnection: AspectScoreSchema,
    energyAndEnthusiasm: AspectScoreSchema,
    encouragingParticipation: AspectScoreSchema,
    interactiveContent: AspectScoreSchema,
    appropriateTone: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  confidenceAndBodyLanguage: z.object({
    posture: AspectScoreSchema.describe("For audio: Infer confidence from vocal posture and assertiveness."),
    eyeContact: AspectScoreSchema.describe("For audio: Infer focus and clarity of direction."),
    gestures: AspectScoreSchema.describe("For audio: Analyze verbal emphasis and rhythm."),
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  knowledgeAndExpertise: z.object({
    depthOfUnderstanding: AspectScoreSchema,
    clearExplanations: AspectScoreSchema,
    properQueryManagement: AspectScoreSchema,
    abilityToAnswerQuestions: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  feedbackMechanism: z.object({
    finalFeedback: AspectScoreSchema,
    timelyFollowUp: AspectScoreSchema,
    realTimeFeedback: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  clarificationsAndFollowUps: z.object({
    encouragingQuestions: AspectScoreSchema,
    providingNextSteps: AspectScoreSchema,
    clearAndConciseResponses: AspectScoreSchema,
    revisitKeyPoints: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  timing: z.object({
    timeForInteraction: AspectScoreSchema,
    joiningOnTime: AspectScoreSchema,
    endingOnTime: AspectScoreSchema,
    overallCategory: z.enum(["Poor", "Average", "Good", "Excellent"]),
  }),
  totalOverallScore: z.number().describe("The total average score from all categories."),
  finalSummary: z.object({
    keyStrengths: z.string().describe("Summary of the key strengths of the presenter."),
    areasOfImprovement: z.string().describe("Summary of the key areas of improvement for the presenter."),
  }),
});
export type MediaPresentationAuditOutput = z.infer<typeof MediaPresentationAuditOutputSchema>;

const presentationAuditPrompt = ai.definePrompt({
  name: 'presentationAuditPrompt',
  input: { schema: MediaPresentationAuditInputSchema },
  output: { schema: MediaPresentationAuditOutputSchema },
  prompt: `You are an expert Presentation Quality Auditor. Analyze the uploaded {{mediaType}} media carefully based on the following matrix.

=== PRESENTATION QUALITY MATRIX ===

1. CLARITY AND ARTICULATION
   - Aspects: Pronunciation, Pacing and Speed, Simple and Concise Language.
   - Goals: Speak clearly, maintain steady natural rhythm, use short sentences.

2. TONE AND ENGAGEMENT
   - Aspects: Audience Connection, Energy and Enthusiasm, Encouraging Participation, Interactive Content, Appropriate Tone.
   - Goals: Ask questions (vibe checks), engage with audience, use formal/professional language.

3. CONFIDENCE AND BEHAVIOR (For Video: Body Language / For Audio: Vocal Confidence)
   - Aspects: Presence/Posture, Focus/Eye Contact, Emphasis/Gestures.
   - Goals Video: Camera at eye level, upright posture, consistent eye contact, natural gestures.
   - Goals Audio: Infer confidence from assertive vocal delivery, lack of filler words, and steady rhythm.

4. KNOWLEDGE AND EXPERTISE
   - Aspects: Depth of Understanding, Clear Explanations, Query Management, Ability to Answer Questions.
   - Goals: Speak beyond content, do not just read text, manage queries efficiently, summarize key takeaways.

5. FEEDBACK MECHANISM
   - Aspects: Final Feedback, Timely Follow-Up, Real-Time Feedback.
   - Goals: Use polls/questions, share results promptly, address feedback consistently.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Aspects: Encouraging Questions, Providing Next Steps, Concise Responses, Revisit Key Points.
   - Goals: Welcoming environment for queries, clear milestones, avoid lengthy explanations.

7. TIMING
   - Aspects: Time for Interaction, Joining on Time, Ending on Time.
   - Goals: Allocate Q&A time, stick to agenda.

=== SCORING GUIDE ===
5 - Excellent: Fully meets criteria.
4 - Good: Mostly meets criteria.
3 - Average: Partially meets criteria.
2 - Below Avg: Struggles to meet criteria.
1 - Poor: Does not meet criteria.

Analyze the {{mediaType}}: {{media url=mediaDataUri}}`,
});

const mediaPresentationAuditFlow = ai.defineFlow(
  {
    name: 'mediaPresentationAuditFlow',
    inputSchema: MediaPresentationAuditInputSchema,
    outputSchema: MediaPresentationAuditOutputSchema,
  },
  async (input) => {
    const { output } = await presentationAuditPrompt(input);
    return output!;
  }
);

export async function virtualPresentationAudit(input: MediaPresentationAuditInput): Promise<MediaPresentationAuditOutput> {
  return mediaPresentationAuditFlow(input);
}
