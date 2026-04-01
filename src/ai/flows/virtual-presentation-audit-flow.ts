
import { ai } from '../genkit';
import { z } from 'zod';

// Define the schema for each individual score and reason
const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief reason/comment for the given score"),
});

// Define the output schema based on the user's matrix
const PresentationAuditOutputSchema = z.object({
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

const PresentationAuditInputSchema = z.object({
  video: z.string().describe('A data URI representing the video to be analyzed.'),
});

// Define the powerful new prompt
const presentationAuditPrompt = ai.definePrompt({
  name: 'presentationAuditPrompt',
  inputSchema: PresentationAuditInputSchema,
  outputSchema: PresentationAuditOutputSchema,
  prompt: `You are an expert Virtual Presentation Quality Auditor. Your task is to meticulously evaluate an uploaded presentation video based on the provided quality matrix.

=== VIRTUAL PRESENTATION QUALITY MATRIX ===

1. CLARITY AND ARTICULATION
   - Aspects: Pronunciation, Pacing and Speed, Simple and Concise Language.
   - How to achieve: Speak clearly, practice beforehand. Maintain steady, natural rhythm. Use short, simple sentences.

2. TONE AND ENGAGEMENT
   - Aspects: Audience Connection, Energy and Enthusiasm, Encouraging Participation, Interactive Content, Appropriate Tone.
   - How to achieve: Ask questions for every 3 to 4 slides, engaging with interns using vibe check by emojis, involving interns in ice breaking sessions, using formal tone of language while communicating.

3. CONFIDENCE AND BODY LANGUAGE
   - Aspects: Posture, Eye Contact, Gestures.
   - How to achieve: Maintain an upright posture with the camera at eye level, using virtual backgrounds and keeping the camera on. Ensure consistent eye contact by looking mostly at the camera. Use natural, controlled gestures to emphasize points.

4. KNOWLEDGE AND EXPERTISE
   - Aspects: Depth of Understanding, Clear Explanations, Proper Query Management in the chat box, Ability to Answer Questions.
   - How to achieve: Ensure a thorough understanding of the topics in the PPT and speaking beyond its content, without reading directly. Clarity in the explanations, manage queries efficiently in the chat. Summarize key takeaways to reinforce understanding.

5. FEEDBACK MECHANISM
   - Aspects: Final Feedback, Timely Follow-Up, Real-Time Feedback.
   - How to achieve: Schedule polls beforehand, share promptly. Address feedback quickly, stay consistent.

6. CLARIFICATIONS AND FOLLOW-UPS
   - Aspects: Encouraging Questions, Providing the next steps in details as weeks pass on, Clear and Concise Responses to Intern's queries, Revisit Key Points.
   - How to achieve: Create a welcoming environment, pause to invite queries, share clear weekly milestones, provide regular progress updates, address questions concisely, avoid lengthy explanations, summarize and recap important takeaways.

7. TIMING
   - Aspects: Time for Interaction, Joining on Time, Ending on Time.
   - How to achieve: Allocate a specific time, stay on schedule, send reminders in advance, encourage early joining, stick to agenda.

=== SCORING GUIDE ===
5 - Excellent: Fully meets the criteria, outstanding performance.
4 - Good: Mostly meets criteria, minor improvements needed.
3 - Average: Partially meets criteria, noticeable gaps.
2 - Below Avg: Struggles to meet criteria, significant improvements needed.
1 - Poor: Does not meet criteria at all.

=== YOUR TASK ===
1. Watch the uploaded presentation video carefully.
2. For each of the 7 quality indicators, score each individual aspect on a scale of 1 to 5.
3. For each score given, provide a brief, concrete reason or comment justifying your rating.
4. Based on the aspect scores, determine an overall category (Poor, Average, Good, Excellent) for each of the 7 quality indicators.
5. Calculate a TOTAL OVERALL SCORE by averaging the scores of all individual aspects across all 7 indicators.
6. Provide a FINAL SUMMARY that clearly outlines the presenter's key strengths and primary areas for improvement.

You must return the entire response as a single, valid JSON object that conforms to the specified output schema.
`,
});

export const virtualPresentationAuditFlow = ai.defineFlow(
  {
    name: 'virtualPresentationAuditFlow',
    inputSchema: PresentationAuditInputSchema,
    outputSchema: PresentationAuditOutputSchema,
  },
  async (input) => {
    const response = await presentationAuditPrompt.generate(
        input, 
        {
            model: 'gemini-pro-vision',
            config: {
                temperature: 0.2,
            },
        }
    );

    return response.output();
  }
);
