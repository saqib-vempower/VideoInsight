'use server';
/**
 * @fileOverview AI Assistant flow for the Dashboard.
 * 
 * - dashboardChatAction - Handles conversation with the user about communication quality.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DashboardChatInputSchema = z.object({
  message: z.string().describe('The user message to the AI assistant.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    text: z.string(),
  })).optional().describe('The conversation history.'),
});

const DashboardChatOutputSchema = z.object({
  response: z.string().describe('The AI assistant response.'),
});

export type DashboardChatInput = z.infer<typeof DashboardChatInputSchema>;
export type DashboardChatOutput = z.infer<typeof DashboardChatOutputSchema>;

export async function dashboardChatAction(input: DashboardChatInput): Promise<DashboardChatOutput> {
  return dashboardChatFlow(input);
}

const dashboardChatFlow = ai.defineFlow(
  {
    name: 'dashboardChatFlow',
    inputSchema: DashboardChatInputSchema,
    outputSchema: DashboardChatOutputSchema,
  },
  async (input) => {
    const { text } = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      prompt: input.message,
      // In Genkit 1.x, conversation history is passed via the 'messages' property.
      // The 'prompt' property above is automatically appended as the final user message.
      messages: input.history?.map(h => ({ 
        role: h.role, 
        content: [{ text: h.text }] 
      })),
      system: `You are the Video Insight AI Assistant. 
      You help users understand their communication quality audits, provide tips on public speaking, and explain the 7-indicator behavioral matrix. 
      The matrix covers: Clarity, Tone, Confidence, Expertise, Feedback, Follow-ups, and Timing.
      Be concise, professional, and encouraging.`,
    });
    return { response: text || "I'm sorry, I couldn't process that request right now." };
  }
);
