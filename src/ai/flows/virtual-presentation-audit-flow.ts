'use server';
/**
 * @fileOverview AI agent for auditing virtual presentations based on a 7-indicator quality matrix.
 * 
 * - virtualPresentationAudit - Analyzes video media to provide structured scores, justifications, 
 *   and summaries based on Articulation, Engagement, Body Language, Expertise, Feedback, 
 *   Follow-ups, and Timing.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const VirtualPresentationAuditInputSchema = z.object({
  mediaDataUri: z.string().describe("Video as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  userId: z.string(),
});
export type VirtualPresentationAuditInput = z.infer<typeof VirtualPresentationAuditInputSchema>;

const VirtualPresentationAuditOutputSchema = z.object({
  id: z.string(),
  userId: z.string(),
  createdAt: z.string(),
  type: z.string(),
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
    posture: AspectScoreSchema,
    eyeContact: AspectScoreSchema,
    gestures: AspectScoreSchema,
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
export type VirtualPresentationAuditOutput = z.infer<typeof VirtualPresentationAuditOutputSchema>;

const presentationAuditPrompt = ai.definePrompt({
  name: 'presentationAuditPrompt',
  input: { schema: VirtualPresentationAuditInputSchema },
  output: { schema: VirtualPresentationAuditOutputSchema },
  prompt: `You are an expert Virtual Presentation Quality Auditor. Analyze the uploaded presentation video carefully based on the following matrix.

=== VIRTUAL PRESENTATION QUALITY MATRIX ===

1. CLARITY AND ARTICULATION
   - Aspects: Pronunciation, Pacing and Speed, Simple and Concise Language.
   - Goals: Speak clearly, maintain steady natural rhythm, use short sentences.

2. TONE AND ENGAGEMENT
   - Aspects: Audience Connection, Energy and Enthusiasm, Encouraging Participation, Interactive Content, Appropriate Tone.
   - Goals: Ask questions (vibe checks), engage with emojis, use formal/professional language.

3. CONFIDENCE AND BODY LANGUAGE
   - Aspects: Posture, Eye Contact, Gestures.
   - Goals: Camera at eye level, upright posture, consistent eye contact with camera, natural gestures.

4. KNOWLEDGE AND EXPERTISE
   - Aspects: Depth of Understanding, Clear Explanations, Query Management, Ability to Answer Questions.
   - Goals: Speak beyond slides, do not just read text, manage chat queries efficiently, summarize key takeaways.

5. FEEDBACK MECHANISM
   - Aspects: Final Feedback, Timely Follow-Up, Real-Time Feedback.
   - Goals: Use polls, share results promptly, address feedback consistently.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Aspects: Encouraging Questions, Providing Next Steps, Concise Responses, Revisit Key Points.
   - Goals: Welcoming environment for queries, clear weekly milestones, avoid lengthy explanations.

7. TIMING
   - Aspects: Time for Interaction, Joining on Time, Ending on Time.
   - Goals: Allocate Q&A time, send reminders, stick to agenda.

=== SCORING GUIDE ===
5 - Excellent: Fully meets criteria.
4 - Good: Mostly meets criteria.
3 - Average: Partially meets criteria.
2 - Below Avg: Struggles to meet criteria.
1 - Poor: Does not meet criteria.

Analyze the Video: {{media url=mediaDataUri}}`,
});

const virtualPresentationAuditFlow = ai.defineFlow(
  {
    name: 'virtualPresentationAuditFlow',
    inputSchema: VirtualPresentationAuditInputSchema,
    outputSchema: VirtualPresentationAuditOutputSchema,
  },
  async (input) => {
    const { output } = await presentationAuditPrompt(input);
    
    if (output) {
      const db = getFirestore();
      const auditData = {
        ...output,
        userId: input.userId,
        createdAt: new Date().toISOString(),
        type: 'virtual-presentation',
      };
      const docRef = await db.collection('audits').add(auditData);
      return { ...auditData, id: docRef.id };
    }

    return output!;
  }
);

export async function virtualPresentationAudit(input: VirtualPresentationAuditInput): Promise<VirtualPresentationAuditOutput> {
  return virtualPresentationAuditFlow(input);
}
