
'use server';
/**
 * @fileOverview An AI agent that analyzes the quality and security risks of an email draft.
 *
 * - emailQualityScoring - A function that handles the email quality analysis process.
 * - EmailQualityScoringInput - The input type for the emailQualityScoring function.
 * - EmailQualityScoringOutput - The return type for the emailQualityScoring function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmailQualityScoringInputSchema = z.object({
  emailText: z.string().describe('The email draft to be analyzed.'),
});
export type EmailQualityScoringInput = z.infer<
  typeof EmailQualityScoringInputSchema
>;

const EmailQualityScoringOutputSchema = z.object({
  scores: z.object({
    clarity: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for message clarity (0-10).'),
    professionalism: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for professionalism and tone (0-10).'),
    grammar: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for grammar and spelling correctness (0-10).'),
    tone: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for politeness and constructive communication (0-10).'),
    conciseness: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for avoiding unnecessary wording (0-10).'),
    structure: z
      .number()
      .min(0)
      .max(10)
      .describe('Score for including greeting, body, and closing (0-10).'),
  }),
  spam_risk: z.object({
    is_spam: z.boolean().describe('Whether the email exhibits spam-like characteristics.'),
    risk_level: z.enum(['low', 'medium', 'high']).describe('The security risk level of the email content.'),
    reasons: z.array(z.string()).describe('Specific reasons for the spam or security risk classification.'),
  }).describe('Analysis of spam markers and security risks.'),
  issues_detected: z
    .array(z.string())
    .describe('List of detected issues like filler phrases, passive voice, or aggressive language.'),
  suggestions: z
    .array(z.string())
    .describe('Actionable rewrite suggestions to improve the email content.'),
  improved_email: z.string().describe('An improved version of the email.'),
});
export type EmailQualityScoringOutput = z.infer<
  typeof EmailQualityScoringOutputSchema
>;

export async function emailQualityScoring(
  input: EmailQualityScoringInput
): Promise<EmailQualityScoringOutput> {
  return emailQualityScoringFlow(input);
}

const emailQualityScoringPrompt = ai.definePrompt({
  name: 'emailQualityScoringPrompt',
  input: {schema: EmailQualityScoringInputSchema},
  output: {schema: EmailQualityScoringOutputSchema},
  prompt: `You are an AI communication quality and security auditor.

Analyze the following email based on professional business communication standards and security best practices.

1. QUALITY SCORING (0-10):
Clarity – message is easy to understand
Professionalism – tone is respectful and business appropriate
Grammar – spelling and grammar correctness
Tone – polite and constructive communication
Conciseness – avoids unnecessary wording
Structure – includes greeting, body, and closing

2. SPAM & RISK DETECTION:
Check for:
- Phishing indicators (urgent threats, suspicious requests for credentials)
- Spam markers (excessive capitalization, "get rich quick" phrasing, suspicious formatting)
- Sensitive data exposure (unprotected PII, account numbers, or passwords)
- Suspicious links or deceptive calls to action

3. CONTENT ANALYSIS & REWRITE SUGGESTIONS:
- Detect filler phrases, passive voice, and aggressive language.
- Provide a list of SPECIFIC "Rewrite Suggestions". These should be concrete actions the user can take (e.g., "Change 'I think that' to 'I am confident that'").

Return response strictly in JSON format including:
scores
spam_risk
issues_detected
suggestions
improved_email

Email:
{{{emailText}}}`,
});

const emailQualityScoringFlow = ai.defineFlow(
  {
    name: 'emailQualityScoringFlow',
    inputSchema: EmailQualityScoringInputSchema,
    outputSchema: EmailQualityScoringOutputSchema,
  },
  async input => {
    const {output} = await emailQualityScoringPrompt(input);
    return output!;
  }
);
