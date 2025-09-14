// Summarize incident reports for a specific location using AI.

'use server';

/**
 * @fileOverview Summarizes incident reports for a specific location using AI.
 *
 * - summarizeIncidentReports - A function that summarizes incident reports for a given location.
 * - SummarizeIncidentReportsInput - The input type for the summarizeIncidentReports function.
 * - SummarizeIncidentReportsOutput - The return type for the summarizeIncidentReports function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeIncidentReportsInputSchema = z.object({
  location: z.string().describe('The location for which to summarize incident reports.'),
  incidentReports: z.string().describe('A list of incident reports for the specified location.'),
});
export type SummarizeIncidentReportsInput = z.infer<
  typeof SummarizeIncidentReportsInputSchema
>;

const SummarizeIncidentReportsOutputSchema = z.object({
  summary: z.string().describe('A summary of the incident reports for the specified location.'),
});
export type SummarizeIncidentReportsOutput = z.infer<
  typeof SummarizeIncidentReportsOutputSchema
>;

export async function summarizeIncidentReports(
  input: SummarizeIncidentReportsInput
): Promise<SummarizeIncidentReportsOutput> {
  return summarizeIncidentReportsFlow(input);
}

const summarizeIncidentReportsPrompt = ai.definePrompt({
  name: 'summarizeIncidentReportsPrompt',
  input: {schema: SummarizeIncidentReportsInputSchema},
  output: {schema: SummarizeIncidentReportsOutputSchema},
  prompt: `You are an AI assistant that summarizes incident reports for a given location.

  Location: {{{location}}}
  Incident Reports: {{{incidentReports}}}

  Please provide a concise summary of the incident reports for the specified location.
  Summary: `,
});

const summarizeIncidentReportsFlow = ai.defineFlow(
  {
    name: 'summarizeIncidentReportsFlow',
    inputSchema: SummarizeIncidentReportsInputSchema,
    outputSchema: SummarizeIncidentReportsOutputSchema,
  },
  async input => {
    const {output} = await summarizeIncidentReportsPrompt(input);
    return output!;
  }
);
