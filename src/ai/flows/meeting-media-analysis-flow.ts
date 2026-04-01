'use server';
/**
 * @fileOverview AI agent for analyzing meeting quality from audio/video media based on the 7-indicator matrix.
 * 
 * - analyzeMeetingMedia - Processes audio or video to provide structured scores across the 7-indicator quality matrix.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const MeetingMediaInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio or video as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  mediaType: z.enum(['audio', 'video']).describe("The type of media being analyzed."),
});
export type MeetingMediaInput = z.infer<typeof MeetingMediaInputSchema>;

const MeetingMediaOutputSchema = z.object({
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
    posture: AspectScoreSchema,
    eyeContact: AspectScoreSchema,
    gestures: AspectScoreSchema,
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
export type MeetingMediaOutput = z.infer<typeof MeetingMediaOutputSchema>;

const meetingMediaPrompt = ai.definePrompt({
  name: 'meetingMediaPrompt',
  input: { schema: MeetingMediaInputSchema },
  output: { schema: MeetingMediaOutputSchema },
  prompt: `You are an expert Presentation Quality Auditor. Analyze the uploaded {{mediaType}} media carefully based on the following 7-indicator matrix.

=== QUALITY MATRIX GUIDELINES ===

1. CLARITY AND ARTICULATION
   - Goal: Speak clearly, practice beforehand. Maintain steady, natural rhythm. Use short, simple sentences.

2. TONE AND ENGAGEMENT
   - Goal: Ask questions for every 3 to 4 slides/minutes, engaging with audience (using vibe checks, emojis, ice breaking), and maintain a formal tone.

3. CONFIDENCE AND BODY LANGUAGE
   - Goal: Maintain upright posture, camera at eye level, virtual backgrounds active. Consistent eye contact with camera. Natural gestures.
   - For AUDIO only: Infer confidence from verbal markers (assertive vs passive, filler words).

4. KNOWLEDGE AND EXPERTISE
   - Goal: Thorough understanding of topics, speak beyond slides, don't read directly. Manage queries efficiently. Summarize takeaways.

5. FEEDBACK MECHANISM
   - Goal: Schedule polls beforehand, share promptly. Address feedback quickly, stay consistent.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Goal: Welcoming environment, share clear weekly milestones, regular progress updates. Address questions concisely, avoid lengthy explanations.

7. TIMING
   - Goal: Allocate specific time for Q&A, stay on schedule, send reminders in advance, encourage early joining, stick to agenda.

=== SCORING GUIDE ===
5 - Excellent
4 - Good
3 - Average
2 - Below Average
1 - Poor

Analyze the Media: {{media url=mediaDataUri}}`,
});

const meetingMediaFlow = ai.defineFlow(
  {
    name: 'meetingMediaFlow',
    inputSchema: MeetingMediaInputSchema,
    outputSchema: MeetingMediaOutputSchema,
  },
  async (input) => {
    const { output } = await meetingMediaPrompt(input);
    return output!;
  }
);

export async function analyzeMeetingMedia(input: MeetingMediaInput): Promise<MeetingMediaOutput> {
  return meetingMediaFlow(input);
}