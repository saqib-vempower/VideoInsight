'use server';
/**
 * @fileOverview AI agent for analyzing meeting quality from audio/video media.
 * 
 * - analyzeMeetingMedia - Processes audio or video to provide scores, detected issues, 
 *   behavioral insights, and executive summaries using multimodal NLP.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MeetingMediaInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio or video as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  mediaType: z.enum(['audio', 'video']).describe("The type of media being analyzed."),
});
export type MeetingMediaInput = z.infer<typeof MeetingMediaInputSchema>;

const MeetingMediaOutputSchema = z.object({
  scores: z.object({
    clarity: z.number().min(0).max(10).describe('Clarity of goals and communication.'),
    productivity: z.number().min(0).max(10).describe('Efficiency of the meeting discussion.'),
    participation: z.number().min(0).max(10).describe('Balance and quality of participant contribution.'),
    actionability: z.number().min(0).max(10).describe('How clear and specific the next steps are.'),
    tone: z.number().min(0).max(10).describe('Overall emotional tone and professional atmosphere.'),
  }),
  issues_detected: z.array(z.string()).describe('List of detected productivity, communication, or behavioral issues.'),
  behavioral_insights: z.array(z.string()).optional().describe('Deep insights into participant behavior, body language, or engagement cues (primarily for video).'),
  summary: z.string().describe('A high-level executive summary of the meeting.'),
  action_items: z.array(z.string()).describe('List of clear action items, assignments, and deadlines.'),
});
export type MeetingMediaOutput = z.infer<typeof MeetingMediaOutputSchema>;

const meetingMediaPrompt = ai.definePrompt({
  name: 'meetingMediaPrompt',
  input: { schema: MeetingMediaInputSchema },
  output: { schema: MeetingMediaOutputSchema },
  prompt: `You are an AI Meeting Quality Auditor. 
  
  You will analyze the provided {{mediaType}} media of a professional meeting.
  
  GUIDELINES:
  - If the media is VIDEO: Analyze visual behavioral cues, eye contact, body language, engagement levels, and group dynamics alongside the verbal content.
  - If the media is AUDIO: Focus heavily on vocal tone, speech patterns, sentiment in the dialogue, and the flow of conversation.

  SCORING (0-10):
  - Clarity: Did the meeting have a clear purpose? Were outcomes well-defined?
  - Productivity: Did the group stay on topic? Was time managed well?
  - Participation: Did one person dominate? Was contribution diverse?
  - Actionability: Are the next steps ambiguous or concrete?
  - Tone: Was it collaborative or confrontational? Professional or too informal?

  NLP ANALYSIS:
  - Detect specific issues (e.g., tangents, interruptions, lack of conclusion).
  - For video, provide behavioral insights (e.g., "Participants appeared distracted during the Q3 projection", "Nodding and positive facial cues noted during the marketing pitch").

  Media: {{media url=mediaDataUri}}`,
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
