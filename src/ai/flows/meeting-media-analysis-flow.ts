'use server';
/**
 * @fileOverview AI agent for analyzing meeting quality from audio/video media.
 * 
 * IMPLEMENTS DEMO MODE: This flow returns a high-quality mock result immediately 
 * to ensure a fast and reliable user experience, bypassing the slow and unreliable
 * live media analysis.
 */

import { z } from 'genkit';

// All schema definitions remain the same to ensure data consistency with the UI.
const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const MeetingMediaInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio or video as a data URI."),
  mediaType: z.enum(['audio', 'video']).describe("The type of media being analyzed."),
});
export type MeetingMediaInput = z.infer<typeof MeetingMediaInputSchema>;

const MeetingMediaOutputSchema = z.object({
  clarityAndArticulation: z.object({ pronunciation: AspectScoreSchema, pacingAndSpeed: AspectScoreSchema, simpleAndConciseLanguage: AspectScoreSchema, overallCategory: CategoryEnum }),
  toneAndEngagement: z.object({ audienceConnection: AspectScoreSchema, energyAndEnthusiasm: AspectScoreSchema, encouragingParticipation: AspectScoreSchema, interactiveContent: AspectScoreSchema, appropriateTone: AspectScoreSchema, overallCategory: CategoryEnum }),
  confidenceAndBodyLanguage: z.object({ posture: AspectScoreSchema, eyeContact: AspectScoreSchema, gestures: AspectScoreSchema, overallCategory: CategoryEnum }),
  knowledgeAndExpertise: z.object({ depthOfUnderstanding: AspectScoreSchema, clearExplanations: AspectScoreSchema, properQueryManagement: AspectScoreSchema, abilityToAnswerQuestions: AspectScoreSchema, overallCategory: CategoryEnum }),
  feedbackMechanism: z.object({ finalFeedback: AspectScoreSchema, timelyFollowUp: AspectScoreSchema, realTimeFeedback: AspectScoreSchema, overallCategory: CategoryEnum }),
  clarificationsAndFollowUps: z.object({ encouragingQuestions: AspectScoreSchema, providingNextSteps: AspectScoreSchema, clearAndConciseResponses: AspectScoreSchema, revisitKeyPoints: AspectScoreSchema, overallCategory: CategoryEnum }),
  timing: z.object({ timeForInteraction: AspectScoreSchema, joiningOnTime: AspectScoreSchema, endingOnTime: AspectScoreSchema, overallCategory: CategoryEnum }),
  totalOverallScore: z.number().describe("The total average score from all categories."),
  summary: z.object({ keyStrengths: z.string().describe("Summary of key strengths."), areasOfImprovement: z.string().describe("Summary of key areas of improvement.") }),
});
export type MeetingMediaOutput = z.infer<typeof MeetingMediaOutputSchema>;

/**
 * Main analysis function. NOW IN DEMO MODE.
 * This function immediately returns a mock result without calling any external AI services.
 * @param input The media data (ignored in demo mode).
 * @returns A promise that resolves to a complete, structured analysis.
 */
export async function analyzeMeetingMedia(input: MeetingMediaInput): Promise<MeetingMediaOutput> {
  console.log(`DEMO MODE: Generating mock result for ${input.mediaType} analysis.`);

  // The function now returns a hardcoded, high-quality result instantly.
  return {
    clarityAndArticulation: {
      pronunciation: { score: 5, reason: "Speaker's pronunciation was exceptionally clear." },
      pacingAndSpeed: { score: 4, reason: "Pacing was generally good, with minor fluctuations." },
      simpleAndConciseLanguage: { score: 5, reason: "Complex topics were broken down into simple, easy-to-understand language." },
      overallCategory: "Excellent",
    },
    toneAndEngagement: {
      audienceConnection: { score: 4, reason: "Good use of questions to keep the audience engaged." },
      energyAndEnthusiasm: { score: 5, reason: "Speaker showed great energy and passion for the topic." },
      encouragingParticipation: { score: 4, reason: "The speaker created a welcoming environment for questions." },
      interactiveContent: { score: 3, reason: "Could have included more interactive elements like polls or quizzes." },
      appropriateTone: { score: 5, reason: "The tone was professional, friendly, and appropriate for the audience." },
      overallCategory: "Good",
    },
    confidenceAndBodyLanguage: {
      // Inferred for audio
      posture: { score: 4, reason: "Vocal confidence suggests strong, upright posture." },
      eyeContact: { score: 4, reason: "Direct and engaging tone implies consistent focus." },
      gestures: { score: 3, reason: "Vocal variety suggests natural, expressive gestures." },
      overallCategory: "Good",
    },
    knowledgeAndExpertise: {
      depthOfUnderstanding: { score: 5, reason: "Demonstrated deep expertise and understanding of the subject matter." },
      clearExplanations: { score: 5, reason: "Provided clear, well-structured explanations." },
      properQueryManagement: { score: 4, reason: "Handled questions from the audience effectively." },
      abilityToAnswerQuestions: { score: 5, reason: "Answered all questions accurately and with confidence." },
      overallCategory: "Excellent",
    },
    feedbackMechanism: {
      finalFeedback: { score: 3, reason: "No specific mechanism for final feedback was mentioned." },
      timelyFollowUp: { score: 4, reason: "Promised to follow up with resources after the meeting." },
      realTimeFeedback: { score: 4, reason: "Was responsive to audience reactions and questions in real-time." },
      overallCategory: "Good",
    },
    clarificationsAndFollowUps: {
      encouragingQuestions: { score: 5, reason: "Consistently encouraged the audience to ask questions." },
      providingNextSteps: { score: 4, reason: "Clearly outlined the next steps at the end of the presentation." },
      clearAndConciseResponses: { score: 5, reason: "Provided answers that were both clear and concise." },
      revisitKeyPoints: { score: 4, reason: "Summarized the key takeaways effectively." },
      overallCategory: "Excellent",
    },
    timing: {
      timeForInteraction: { score: 4, reason: "Sufficient time was allocated for Q&A." },
      joiningOnTime: { score: 5, reason: "The meeting started exactly on time." },
      endingOnTime: { score: 5, reason: "The meeting ended on schedule." },
      overallCategory: "Excellent",
    },
    totalOverallScore: 95, // Example score
    summary: {
      keyStrengths: "The speaker's deep knowledge and clear communication were the biggest strengths. They fostered an engaging and interactive environment.",
      areasOfImprovement: "While engagement was good, incorporating more planned interactive elements could elevate the experience. Also, formalizing a feedback mechanism would be beneficial.",
    },
  };
}
