'use server';
/**
 * @fileOverview Mock AI agent for auditing virtual presentations.
 * This file is currently in DEMO MODE to bypass external API errors.
 */

import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const VirtualPresentationAuditInputSchema = z.object({
  mediaDataUri: z.string().describe("Video as a data URI."),
});

const VirtualPresentationAuditOutputSchema = z.object({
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

export async function virtualPresentationAudit(input: { mediaDataUri: string }): Promise<VirtualPresentationAuditOutput> {
  console.log("DEMO MODE: Generating mock video audit result...");
  
  await new Promise(resolve => setTimeout(resolve, 3000));

  return {
    clarityAndArticulation: {
      pronunciation: { score: 5, reason: "Extremely clear pronunciation throughout." },
      pacingAndSpeed: { score: 4, reason: "Good pacing, slightly fast during introduction." },
      simpleAndConciseLanguage: { score: 5, reason: "Used short, punchy sentences that were easy to follow." },
      overallCategory: "Excellent"
    },
    toneAndEngagement: {
      audienceConnection: { score: 4, reason: "Strong connection, used attendee names effectively." },
      energyAndEnthusiasm: { score: 5, reason: "High energy level maintained for the duration." },
      encouragingParticipation: { score: 4, reason: "Used emojis and interactive ice-breakers." },
      interactiveContent: { score: 5, reason: "Visuals were engaging and moved at a good rhythm." },
      appropriateTone: { score: 5, reason: "Formal but friendly corporate tone." },
      overallCategory: "Excellent"
    },
    confidenceAndBodyLanguage: {
      posture: { score: 5, reason: "Maintained upright posture with camera at eye level." },
      eyeContact: { score: 4, reason: "Consistent eye contact with the lens." },
      gestures: { score: 5, reason: "Natural hand gestures added emphasis without distraction." },
      overallCategory: "Excellent"
    },
    knowledgeAndExpertise: {
      depthOfUnderstanding: { score: 4, reason: "Demonstrated broad knowledge of subject matter." },
      clearExplanations: { score: 5, reason: "Explained technical roadmap with clarity." },
      properQueryManagement: { score: 4, reason: "Managed chat queries with professional poise." },
      abilityToAnswerQuestions: { score: 5, reason: "Handled tough questions with data-backed answers." },
      overallCategory: "Excellent"
    },
    feedbackMechanism: {
      finalFeedback: { score: 5, reason: "Scheduled and shared poll results immediately." },
      timelyFollowUp: { score: 4, reason: "Commitment to follow-up was clear and documented." },
      realTimeFeedback: { score: 5, reason: "Addressed non-verbal cues from audience via video." },
      overallCategory: "Excellent"
    },
    clarificationsAndFollowUps: {
      encouragingQuestions: { score: 4, reason: "Welcoming environment for open discussion." },
      providingNextSteps: { score: 5, reason: "Clearly defined next steps and ownership." },
      clearAndConciseResponses: { score: 4, reason: "Responses were punchy and on-point." },
      revisitKeyPoints: { score: 5, reason: "Strong final summary of key milestones." },
      overallCategory: "Excellent"
    },
    timing: {
      timeForInteraction: { score: 5, reason: "Ample time left for Q&A at the end." },
      joiningOnTime: { score: 5, reason: "Presenter was in the room 5 minutes early." },
      endingOnTime: { score: 4, reason: "Session ended exactly on the minute." },
      overallCategory: "Excellent"
    },
    totalOverallScore: 116,
    finalSummary: {
      keyStrengths: "Excellent command of virtual presence. Both the body language and verbal articulation were benchmark quality.",
      areasOfImprovement: "A slightly slower intro pace would further enhance the clarity of the opening hook."
    }
  };
}
