import { config } from 'dotenv';
config();

import '@/ai/flows/generate-safety-score.ts';
import '@/ai/flows/summarize-incident-reports.ts';
