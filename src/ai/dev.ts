import { config } from 'dotenv';
config();

import '@/ai/flows/meeting-analysis-flow.ts';
import '@/ai/flows/meeting-media-analysis-flow.ts';
import '@/ai/flows/email-quality-scoring-flow.ts';
import '@/ai/flows/transcript-audit-flow.ts';
import '@/ai/flows/virtual-presentation-audit-flow.ts';
import '@/ai/flows/dashboard-chat-flow.ts';
