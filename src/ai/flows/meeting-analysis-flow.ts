'use server';
/**
 * @fileOverview An AI agent that analyzes meeting transcripts to provide scores,
 * detected issues (like lack of clarity or tangents), and a summarized version.
 *
 * - analyzeMeeting - A function that handles the meeting analysis process.
 * - MeetingAnalysisInput - The input type for the analyzeMeeting function.
 * - MeetingAnalysisOutput - The return type for the analyzeMeeting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MeetingAnalysisInputSchema = z.object({
  transcriptText: z.string().describe('The full transcript of the meeting to be analyzed.'),
});
export type MeetingAnalysisInput = z.infer<typeof MeetingAnalysisInputSchema>;

const MeetingAnalysisOutputSchema = z.object({
  scores: z.object({
    clarity: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: how clear the meeting goals and outcomes were.'),
    productivity: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: how efficient the discussion was.'),
    participation: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: balance of contribution among participants.'),
    actionability: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: how clearly action items were defined.'),
    tone: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: general sentiment and collaboration quality.'),
    structure: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: adherence to an agenda or logical flow.'),
  }),
  issues_detected: z
    .array(z.string())
    .describe('List of issues detected, such as tangents, interruptions, or unresolved conflicts.'),
  suggestions: z
    .array(z.string())
    .describe('List of concrete suggestions for improving future meetings.'),
  improved_summary: z.string().describe('A concise summary of the meeting, including key decisions and action items.'),
});
export type MeetingAnalysisOutput = z.infer<typeof MeetingAnalysisOutputSchema>;

const meetingAnalysisPrompt = ai.definePrompt({
  name: 'meetingAnalysisPrompt',
  input: { schema: MeetingAnalysisInputSchema },
  output: { schema: MeetingAnalysisOutputSchema },
  prompt: `You are an AI Meeting Productivity Auditor.

Analyze the following meeting transcript based on professional collaboration standards.

Score from 0-10:
Clarity – Goals and outcomes are easy to identify.
Productivity – Discussion stayed focused and efficient.
Participation – Contribution was balanced (or appropriate for the roles).
Actionability – Next steps are clear and assigned.
Tone – Sentiment was constructive and professional.
Structure – Logical flow or agenda adherence.

Also detect:
- long tangents
- interruptions
- lack of clear conclusion
- dominance by one speaker

Return response strictly in JSON format including:
scores
issues_detected
suggestions
improved_summary

Transcript:
{{{transcriptText}}}`,
});

const meetingAnalysisFlow = ai.defineFlow(
  {
    name: 'meetingAnalysisFlow',
    inputSchema: MeetingAnalysisInputSchema,
    outputSchema: MeetingAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await meetingAnalysisPrompt(input);
    return output!;
  }
);

export async function analyzeMeeting(
  input: MeetingAnalysisInput
): Promise<MeetingAnalysisOutput> {
  return meetingAnalysisFlow(input);
}
