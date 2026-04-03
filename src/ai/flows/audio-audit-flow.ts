'use server';
/**
 * @fileOverview Mock AI agent for auditing audio recordings.
 */

import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

export async function audioAudit(input: { mediaDataUri: string }): Promise<any> {
  console.log("DEMO MODE: Generating mock audio audit result...");
  
  await new Promise(resolve => setTimeout(resolve, 2000));

  return {
    clarityAndArticulation: {
      pronunciation: { score: 5, reason: "Vocal clarity was exceptional." },
      pacingAndSpeed: { score: 4, reason: "Slightly rapid but remained intelligible." },
      simpleAndConciseLanguage: { score: 5, reason: "Phrasing was clear and professional." },
      overallCategory: "Excellent"
    },
    toneAndEngagement: {
      audienceConnection: { score: 3, reason: "Inferred engagement from verbal enthusiasm." },
      energyAndEnthusiasm: { score: 5, reason: "High energy projected through voice." },
      encouragingParticipation: { score: 4, reason: "Strong use of rhetorical and direct questions." },
      interactiveContent: { score: 3, reason: "Standard verbal engagement detected." },
      appropriateTone: { score: 5, reason: "Professional and authoritative tone." },
      overallCategory: "Good"
    },
    confidenceAndBodyLanguage: {
      posture: { score: 3, reason: "Neutral (Audio only)." },
      eyeContact: { score: 3, reason: "Neutral (Audio only)." },
      gestures: { score: 3, reason: "Neutral (Audio only)." },
      overallCategory: "Average"
    },
    knowledgeAndExpertise: {
      depthOfUnderstanding: { score: 5, reason: "Clear demonstration of topic depth." },
      clearExplanations: { score: 5, reason: "Complex terms were explained simply." },
      properQueryManagement: { score: 4, reason: "Effective verbal handling of questions." },
      abilityToAnswerQuestions: { score: 5, reason: "Confident and correct answers given." },
      overallCategory: "Excellent"
    },
    feedbackMechanism: {
      finalFeedback: { score: 4, reason: "Verbal prompt for feedback given at close." },
      timelyFollowUp: { score: 4, reason: "Clear verbal commitment to follow up." },
      realTimeFeedback: { score: 4, reason: "Frequent 'check-ins' for understanding." },
      overallCategory: "Good"
    },
    clarificationsAndFollowUps: {
      encouragingQuestions: { score: 5, reason: "Very welcoming vocal tone for queries." },
      providingNextSteps: { score: 5, reason: "Explicitly shared the next 3 steps." },
      clearAndConciseResponses: { score: 4, reason: "Maintained focus during Q&A segment." },
      revisitKeyPoints: { score: 5, reason: "Succinct recap of major points." },
      overallCategory: "Excellent"
    },
    timing: {
      timeForInteraction: { score: 5, reason: "Allocated correct time for discussion." },
      joiningOnTime: { score: 5, reason: "Session started immediately." },
      endingOnTime: { score: 5, reason: "Concluded exactly on time." },
      overallCategory: "Excellent"
    },
    totalOverallScore: 108,
    summary: {
      keyStrengths: "Exceptional vocal confidence and clarity of explanation. Demonstrated deep subject matter expertise.",
      areasOfImprovement: "Consider utilizing more dramatic pauses for key emphasis."
    }
  };
}
