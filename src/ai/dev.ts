import { config } from 'dotenv';
config();

import '@/ai/flows/email-quality-scoring-flow.ts';
import '@/ai/flows/email-issue-detection-flow.ts';
import '@/ai/flows/ai-email-suggestions-flow.ts';
import '@/ai/flows/ai-email-rewrite-flow.ts';