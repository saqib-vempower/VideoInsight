import {ai, genkit} from 'genkit';
import {z} from 'zod';

const Prompt = `
You are an expert in communication, tasked with analyzing the text below for clarity, tone, and productivity. 

Provide a JSON object with the following structure: 
- \"summary\": A brief, overall summary of the analysis.
- \"scores\": An object with numerical scores (0-100) for \"clarity\", \"tone\", and \"productivity\".
- \"actionItems\": An array of strings with specific, actionable advice for improvement.
- \"fullMatrixResult\": An object containing the full, detailed analysis matrix.

Analyze the following text:
`;

// This function is modified to return a hardcoded mock analysis for demo purposes.
export const analyse = async ({text}: {text: string}) => {
  console.log('Executing mock analysis for demo.');

  // Immediately return a pre-written, high-quality scorecard.
  // This bypasses the failing call to the Google AI model.
  return {
    summary: "This is a sample analysis. The email is clear and professional, with well-defined action items. It effectively communicates the intended message.",
    scores: {
        clarity: 92,
        tone: 88,
        productivity: 95,
        relevance: 90,
        impact: 94
    },
    actionItems: [
        "This is a sample action item. Consider adding a specific deadline for the requested action.",
        "This is another sample item. The tone is good, but could be slightly more collaborative."
    ],
    fullMatrixResult: {
        "detailedAnalysis": "This mock analysis demonstrates the structure of a full result matrix for demo purposes."
    }
  };
};