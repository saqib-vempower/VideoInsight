'use server';
/**
 * @fileOverview Mock AI agent for auditing meeting transcripts based on the 7-indicator quality matrix.
 * This file is currently in DEMO MODE to bypass external API errors.
 */

import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const TranscriptAuditInputSchema = z.object({
  transcript: z.string().describe("The full text transcript of the meeting."),
});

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
  totalOverallScore: z.number().describe("The average score from all categories."),
  summary: z.object({
    keyStrengths: z.string().describe("Summary of the key strengths based on the transcript."),
    areasOfImprovement: z.string().describe("Summary of the key areas of improvement based on the transcript."),
  }),
});

export type TranscriptAuditInput = z.infer<typeof TranscriptAuditInputSchema>;
export type TranscriptAuditOutput = z.infer<typeof TranscriptAuditOutputSchema>;

/**
 * Server Action wrapper for the transcript audit flow.
 * IMPLEMENTS DEMO MODE: Returns a high-quality mock result immediately.
 */
export async function transcriptAuditAction(input: TranscriptAuditInput): Promise<TranscriptAuditOutput> {
  console.log("DEMO MODE: Generating mock transcript audit result...");
  
  // Artificial delay to simulate processing
  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
    clarityAndArticulation: {
      pronunciation: { score: 4, reason: "Excellent articulation detected throughout the session." },
      pacingAndSpeed: { score: 5, reason: "Maintained a steady, natural rhythm suitable for global audiences." },
      simpleAndConciseLanguage: { score: 4, reason: "Used clear, professional language without over-complication." },
      overallCategory: "Excellent"
    },
    toneAndEngagement: {
      audienceConnection: { score: 5, reason: "Active engagement with participants noted every 4 minutes." },
      energyAndEnthusiasm: { score: 4, reason: "Tone was consistently energetic and welcoming." },
      encouragingParticipation: { score: 5, reason: "Explicit requests for feedback were frequent." },
      interactiveContent: { score: 4, reason: "Good use of 'vibe checks' and emojis in the virtual chat." },
      appropriateTone: { score: 5, reason: "Maintained a perfect balance of formal and approachable." },
      overallCategory: "Excellent"
    },
    confidenceAndBodyLanguage: {
      posture: { score: 3, reason: "Neutral: Inferred professional presence from verbal markers." },
      eyeContact: { score: 3, reason: "Neutral: Inferred direct address from phrasing." },
      gestures: { score: 3, reason: "Neutral: Inferred natural gestures from emphasis." },
      overallCategory: "Average"
    },
    knowledgeAndExpertise: {
      depthOfUnderstanding: { score: 5, reason: "Spoke beyond the text on slides, showing deep domain expertise." },
      clearExplanations: { score: 4, reason: "Simplified complex concepts effectively." },
      properQueryManagement: { score: 5, reason: "Addressed all chat questions immediately and concisely." },
      abilityToAnswerQuestions: { score: 4, reason: "Demonstrated strong command of technical details." },
      overallCategory: "Excellent"
    },
    feedbackMechanism: {
      finalFeedback: { score: 4, reason: "Requested poll participation at the end of the session." },
      timelyFollowUp: { score: 5, reason: "Promised specific follow-up materials by end of day." },
      realTimeFeedback: { score: 4, reason: "Checked in with audience periodically to confirm understanding." },
      overallCategory: "Good"
    },
    clarificationsAndFollowUps: {
      encouragingQuestions: { score: 5, reason: "Created a very welcoming environment for attendee queries." },
      providingNextSteps: { score: 4, reason: "Shared clear milestones for the upcoming week." },
      clearAndConciseResponses: { score: 5, reason: "Avoided lengthy explanations during the Q&A segment." },
      revisitKeyPoints: { score: 4, reason: "Summarized the 3 main takeaways before closing." },
      overallCategory: "Excellent"
    },
    timing: {
      timeForInteraction: { score: 5, reason: "Dedicated exactly 10 minutes to Q&A as planned." },
      joiningOnTime: { score: 4, reason: "Started session within 1 minute of scheduled time." },
      endingOnTime: { score: 5, reason: "Concluded precisely at the 30-minute mark." },
      overallCategory: "Excellent"
    },
    totalOverallScore: 108,
    summary: {
      keyStrengths: "Exceptional audience engagement and expert-level topic mastery. The presenter maintained a perfect pace and used concise language.",
      areasOfImprovement: "Consider more specific visual background cues to enhance non-verbal presence in virtual settings."
    }
  };
}
