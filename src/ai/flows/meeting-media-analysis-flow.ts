
'use server';
/**
 * @fileOverview AI agent for analyzing meeting quality from audio/video media.
 *
 * - analyzeMeetingMedia - Processes audio/video to provide scores and behavioral insights.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MeetingMediaInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio or video as a data URI that must include a MIME type and use Base64 encoding."),
  mediaType: z.enum(['audio', 'video']).describe("The type of media being analyzed."),
});
export type MeetingMediaInput = z.infer<typeof MeetingMediaInputSchema>;

const MeetingMediaOutputSchema = z.object({
  scores: z.object({
    clarity: z.number().min(0).max(10).describe('Clarity of goals and communication.'),
    productivity: z.number().min(0).max(10).describe('Efficiency of the meeting.'),
    participation: z.number().min(0).max(10).describe('Balance of contribution.'),
    actionability: z.number().min(0).max(10).describe('How clear the next steps are.'),
    tone: z.number().min(0).max(10).describe('Emotional tone and professional atmosphere.'),
  }),
  issues_detected: z.array(z.string()).describe('List of detected productivity or communication issues.'),
  behavioral_insights: z.array(z.string()).optional().describe('Insights into participant behavior, body language, or engagement (primarily for video).'),
  summary: z.string().describe('Concise summary of the meeting.'),
  action_items: z.array(z.string()).describe('List of clear action items and assignments.'),
});
export type MeetingMediaOutput = z.infer<typeof MeetingMediaOutputSchema>;

const meetingMediaPrompt = ai.definePrompt({
  name: 'meetingMediaPrompt',
  input: { schema: MeetingMediaInputSchema },
  output: { schema: MeetingMediaOutputSchema },
  prompt: `You are an AI Meeting Quality Auditor. 
  
  You will analyze the provided {{mediaType}} media of a meeting.
  
  If the media is VIDEO, pay close attention to behavioral cues, engagement, and group dynamics. 
  If the media is AUDIO, focus on the content of the conversation, tone of voice, and speech patterns.

  Score the following from 0-10:
  - Clarity: How well-defined the purpose and outcomes were.
  - Productivity: Adherence to time and focus on the agenda.
  - Participation: Whether participants were actively involved.
  - Actionability: Clarity of next steps.
  - Tone: Level of professional collaboration and constructive atmosphere.

  Identify specific issues (e.g., tangents, dominance, interruptions).
  For video, provide behavioral insights (e.g., "Speaker A seemed disengaged during the budget discussion", "Strong positive reinforcement during the brainstorming phase").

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
