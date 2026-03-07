'use server';
/**
 * @fileOverview This file implements a Genkit flow for analyzing email quality, detecting specific issues,
 * and providing suggestions along with an improved version of the email.
 *
 * - detectEmailIssues - A function that handles the email analysis process.
 * - EmailIssueDetectionInput - The input type for the detectEmailIssues function.
 * - EmailIssueDetectionOutput - The return type for the detectEmailIssues function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EmailIssueDetectionInputSchema = z.object({
  emailText: z.string().describe('The email draft to be analyzed.'),
});
export type EmailIssueDetectionInput = z.infer<typeof EmailIssueDetectionInputSchema>;

const EmailIssueDetectionOutputSchema = z.object({
  scores: z.object({
    clarity: z.number().int().min(0).max(10).describe('Score for how easy the message is to understand (0-10).'),
    professionalism: z.number().int().min(0).max(10).describe('Score for the tone being respectful and business appropriate (0-10).'),
    grammar: z.number().int().min(0).max(10).describe('Score for spelling and grammar correctness (0-10).'),
    tone: z.number().int().min(0).max(10).describe('Score for polite and constructive communication (0-10).'),
    conciseness: z.number().int().min(0).max(10).describe('Score for avoiding unnecessary wording (0-10).'),
    structure: z.number().int().min(0).max(10).describe('Score for including greeting, body, and closing (0-10).'),
  }).describe('Scores for various aspects of email quality.'),
  issues_detected: z.array(z.string()).describe('A list of specific issues detected in the email, such as filler phrases, passive voice, aggressive language, or missing greeting/closing.'),
  suggestions: z.array(z.string()).describe('A list of suggestions for improving the email.'),
  improved_email: z.string().describe('An improved version of the original email.'),
});
export type EmailIssueDetectionOutput = z.infer<typeof EmailIssueDetectionOutputSchema>;

export async function detectEmailIssues(input: EmailIssueDetectionInput): Promise<EmailIssueDetectionOutput> {
  return emailIssueDetectionFlow(input);
}

const emailAnalysisPrompt = ai.definePrompt({
  name: 'emailAnalysisPrompt',
  input: { schema: EmailIssueDetectionInputSchema },
  output: { schema: EmailIssueDetectionOutputSchema },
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

const emailIssueDetectionFlow = ai.defineFlow(
  {
    name: 'emailIssueDetectionFlow',
    inputSchema: EmailIssueDetectionInputSchema,
    outputSchema: EmailIssueDetectionOutputSchema,
  },
  async (input) => {
    const { output } = await emailAnalysisPrompt(input);
    return output!;
  }
);
