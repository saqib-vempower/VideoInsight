'use server';
import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AspectScoreSchema = z.object({
  score: z.number().min(1).max(5).describe("Score for the aspect (1-5)"),
  reason: z.string().describe("Brief justification for the score."),
});

const AudioAuditInputSchema = z.object({
  mediaDataUri: z.string().describe("Audio as a data URI that must include a MIME type and use Base64 encoding."),
});

const AudioAuditOutputSchema = z.object({
  clarityAndArticulation: z.object({
    pronunciation: AspectScoreSchema,
    pacingAndSpeed: AspectScoreSchema,
    fillerWords: AspectScoreSchema.describe("Score for use of filler words like 'um', 'ah', etc."),
  }),
  toneAndEngagement: z.object({
    energyAndEnthusiasm: AspectScoreSchema,
    appropriateTone: AspectScoreSchema,
    confidence: AspectScoreSchema.describe("Confidence as projected by the user's voice."),
  }),
  knowledgeAndExpertise: z.object({
    clearExplanations: AspectScoreSchema,
    depthOfUnderstanding: AspectScoreSchema,
  }),
  totalOverallScore: z.number().describe("The total average score from all categories."),
  finalSummary: z.object({
    keyStrengths: z.string().describe("Summary of the key vocal strengths of the presenter."),
    areasOfImprovement: z.string().describe("Summary of the key areas of vocal improvement for the presenter."),
  }),
});

const audioAuditPrompt = ai.definePrompt({
  name: 'audioAuditPrompt',
  input: { schema: AudioAuditInputSchema },
  output: { schema: AudioAuditOutputSchema },
  prompt: `You are an expert Public Speaking Auditor. Analyze the uploaded audio recording carefully based on the following matrix. Focus only on vocal characteristics.

=== VOCAL QUALITY MATRIX ===

1. CLARITY AND ARTICULATION
   - Aspects: Pronunciation, Pacing and Speed, Use of Filler Words (e.g., 'um', 'ah').
   - Goals: Speak clearly, maintain a steady natural rhythm, avoid distracting filler words.

2. TONE AND ENGAGEMENT
   - Aspects: Energy and Enthusiasm, Appropriate Tone, Confidence.
   - Goals: Convey energy through voice, use a tone appropriate for the content, sound confident and assured.

3. KNOWLEDGE AND EXPERTISE
   - Aspects: Clear Explanations, Depth of Understanding.
   - Goals: Explain concepts clearly and concisely, demonstrate understanding through vocal delivery.

=== SCORING GUIDE ===
5 - Excellent
4 - Good
3 - Average
2 - Below Avg
1 - Poor

Analyze the Audio: {{media url=mediaDataUri}}`,
});

const audioAuditFlow = ai.defineFlow(
  {
    name: 'audioAuditFlow',
    inputSchema: AudioAuditInputSchema,
    outputSchema: AudioAuditOutputSchema,
  },
  async (input) => {
    const { output } = await audioAuditPrompt(input);
    return output!;
  }
);

export async function audioAudit(input: z.infer<typeof AudioAuditInputSchema>): Promise<z.infer<typeof AudioAuditOutputSchema>> {
  return audioAuditFlow(input);
}
