'use server';
/**
 * @fileOverview An AI agent that analyzes and rewrites email drafts.
 *
 * - aiEmailRewrite - A function that handles the email analysis and rewriting process.
 * - EmailRewriteInput - The input type for the aiEmailRewrite function.
 * - EmailRewriteOutput - The return type for the aiEmailRewrite function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmailRewriteInputSchema = z.object({
  emailText: z.string().describe('The email draft to be analyzed and rewritten.'),
});
export type EmailRewriteInput = z.infer<typeof EmailRewriteInputSchema>;

const EmailRewriteOutputSchema = z.object({
  scores: z.object({
    clarity: z.number().min(0).max(10).describe('Score for how easy the message is to understand (0-10).'),
    professionalism: z.number().min(0).max(10).describe('Score for the respectful and business-appropriate tone (0-10).'),
    grammar: z.number().min(0).max(10).describe('Score for spelling and grammar correctness (0-10).'),
    tone: z.number().min(0).max(10).describe('Score for polite and constructive communication (0-10).'),
    conciseness: z.number().min(0).max(10).describe('Score for avoiding unnecessary wording (0-10).'),
    structure: z.number().min(0).max(10).describe('Score for including greeting, body, and closing (0-10).'),
  }),
  issues_detected: z.array(z.string()).describe('A list of issues detected in the email, such as filler phrases or passive voice.'),
  suggestions: z.array(z.string()).describe('A list of suggestions to improve the email.'),
  improved_email: z.string().describe('The AI-generated improved version of the email.'),
});
export type EmailRewriteOutput = z.infer<typeof EmailRewriteOutputSchema>;

const emailRewritePrompt = ai.definePrompt({
  name: 'emailRewritePrompt',
  input: {schema: EmailRewriteInputSchema},
  output: {schema: EmailRewriteOutputSchema},
  prompt: `You are an AI communication quality auditor.

Analyze the following email based on professional business communication standards.

Score from 0-10:

Clarity – message is easy to understand
Professionalism – tone is respectful and business appropriate
Grammar – spelling and grammar correctness
Tone – polite and constructive communication
Conciseness – avoids unnecessary wording
Structure – includes greeting, body, and closing

Also detect:
- filler phrases
- passive voice
- aggressive language
- missing greeting or closing

Return response strictly in JSON format including:

scores
issues_detected
suggestions
improved_email

Email:
{{{emailText}}}`,
});

const emailRewriteFlow = ai.defineFlow(
  {
    name: 'emailRewriteFlow',
    inputSchema: EmailRewriteInputSchema,
    outputSchema: EmailRewriteOutputSchema,
  },
  async (input) => {
    const {output} = await emailRewritePrompt(input);
    return output!;
  }
);

export async function aiEmailRewrite(input: EmailRewriteInput): Promise<EmailRewriteOutput> {
  return emailRewriteFlow(input);
}
