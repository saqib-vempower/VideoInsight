import { configure, listModels } from '@genkit-ai/core';
import { googleAI } from '@genkit-ai/google-genai';

async function list() {
  configure({
    plugins: [googleAI({ apiVersion: 'v1beta' })],
    logLevel: 'debug',
    enableTracingAndMetrics: true,
  });

  const models = await listModels();
  console.log(JSON.stringify(models, null, 2));
}

list();
