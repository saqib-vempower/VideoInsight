'use server';
/**
 * @fileOverview An AI agent that analyzes email quality, provides scores,
 * suggestions, and an improved email version.
 *
 * - aiEmailSuggestions - A function that handles the email analysis process.
 * - AIEmailSuggestionsInput - The input type for the aiEmailSuggestions function.
 * - AIEmailSuggestionsOutput - The return type for the aiEmailSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIEmailSuggestionsInputSchema = z.object({
  emailText: z.string().describe('The full text of the email to be analyzed.'),
});
export type AIEmailSuggestionsInput = z.infer<typeof AIEmailSuggestionsInputSchema>;

const AIEmailSuggestionsOutputSchema = z.object({
  scores: z.object({
    clarity: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: message is easy to understand.'),
    professionalism: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: tone is respectful and business appropriate.'),
    grammar: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: spelling and grammar correctness.'),
    tone: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: polite and constructive communication.'),
    conciseness: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: avoids unnecessary wording.'),
    structure: z
      .number()
      .min(0)
      .max(10)
      .describe('Score from 0-10: includes greeting, body, and closing.'),
  }),
  issues_detected: z
    .array(z.string())
    .describe('List of issues detected, such as filler phrases, passive voice, or aggressive language.'),
  suggestions: z
    .array(z.string())
    .describe('List of concrete suggestions for improving the email.'),
  improved_email: z.string().describe('An improved version of the email draft.'),
});
export type AIEmailSuggestionsOutput = z.infer<typeof AIEmailSuggestionsOutputSchema>;

export async function aiEmailSuggestions(
  input: AIEmailSuggestionsInput
): Promise<AIEmailSuggestionsOutput> {
  return aiEmailSuggestionsFlow(input);
}

const emailAnalysisPrompt = ai.definePrompt({
  name: 'emailAnalysisPrompt',
  input: { schema: AIEmailSuggestionsInputSchema },
  output: { schema: AIEmailSuggestionsOutputSchema },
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

Return response strictly in JSON format including:

scores
issues_detected
suggestions
improved_email

Email:
{{{emailText}}}`,
});

const aiEmailSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiEmailSuggestionsFlow',
    inputSchema: AIEmailSuggestionsInputSchema,
    outputSchema: AIEmailSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await emailAnalysisPrompt(input);
    return output!;
  }
);
