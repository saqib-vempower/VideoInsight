'use server';
/**
 * @fileOverview An AI agent that analyzes meeting transcripts.
 * 
 * IMPLEMENTS DEMO MODE: This flow now returns a high-quality mock result 
 * in the 7-indicator matrix format to ensure compatibility with the updated UI,
 * regardless of which analysis (media or transcript) is performed.
 */

import { z } from 'genkit';

// Input schema (kept for compatibility, but ignored in demo mode)
const MeetingAnalysisInputSchema = z.object({
  transcriptText: z.string().describe('The full transcript of the meeting to be analyzed.'),
});
export type MeetingAnalysisInput = z.infer<typeof MeetingAnalysisInputSchema>;

// OUTPUT SCHEMA: This now mirrors the detailed 7-indicator matrix schema to match the UI.
const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const CategoryEnum = z.enum(["Poor", "Average", "Good", "Excellent"]);

const MeetingAnalysisOutputSchema = z.object({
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
export type MeetingAnalysisOutput = z.infer<typeof MeetingAnalysisOutputSchema>;

/**
 * Main analysis function. NOW IN DEMO MODE.
 * This function immediately returns a mock result in the 7-indicator matrix format.
 * @param input The transcript data (ignored in demo mode).
 * @returns A promise that resolves to a complete, structured analysis.
 */
export async function analyzeMeeting(input: MeetingAnalysisInput): Promise<MeetingAnalysisOutput> {
  console.log(`DEMO MODE: Generating mock matrix result for transcript analysis.`);

  // Returns the same high-quality, hardcoded result as the media analysis flow.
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
    totalOverallScore: 95,
    summary: {
      keyStrengths: "The speaker's deep knowledge and clear communication were the biggest strengths. They fostered an engaging and interactive environment.",
      areasOfImprovement: "While engagement was good, incorporating more planned interactive elements could elevate the experience. Also, formalizing a feedback mechanism would be beneficial.",
    },
  };
}
