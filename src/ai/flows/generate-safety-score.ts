'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a real-time safety score based on location and reported incidents.
 *
 * - generateSafetyScore - A function that takes location data and reported incidents as input and returns a safety score.
 * - GenerateSafetyScoreInput - The input type for the generateSafetyScore function.
 * - GenerateSafetyScoreOutput - The return type for the generateSafetyScore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSafetyScoreInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
  reportedIncidents: z
    .string()
    .describe(
      'A description of the reported incidents in the area, including type and time.'
    ),
});
export type GenerateSafetyScoreInput = z.infer<typeof GenerateSafetyScoreInputSchema>;

const GenerateSafetyScoreOutputSchema = z.object({
  safetyScore: z
    .number()
    .describe(
      'A numerical score between 0 and 100 representing the safety of the location. Higher is safer.'
    ),
  safetyAssessment: z
    .string()
    .describe(
      'A textual assessment of the safety of the location, based on the score and reported incidents.'
    ),
});
export type GenerateSafetyScoreOutput = z.infer<typeof GenerateSafetyScoreOutputSchema>;

export async function generateSafetyScore(
  input: GenerateSafetyScoreInput
): Promise<GenerateSafetyScoreOutput> {
  return generateSafetyScoreFlow(input);
}

const generateSafetyScorePrompt = ai.definePrompt({
  name: 'generateSafetyScorePrompt',
  input: {schema: GenerateSafetyScoreInputSchema},
  output: {schema: GenerateSafetyScoreOutputSchema},
  prompt: `You are an AI assistant designed to assess the safety of a location based on its coordinates and reported incidents. Given the following information, generate a safety score between 0 and 100 (higher is safer) and provide a brief safety assessment.

Latitude: {{latitude}}
Longitude: {{longitude}}
Reported Incidents: {{reportedIncidents}}

Consider the severity, recency, and frequency of the reported incidents when determining the safety score and assessment. A location with no recent incidents should have a high safety score. A location with frequent, severe incidents should have a low safety score.

Safety Score (0-100): 
Safety Assessment:`,
});

const generateSafetyScoreFlow = ai.defineFlow(
  {
    name: 'generateSafetyScoreFlow',
    inputSchema: GenerateSafetyScoreInputSchema,
    outputSchema: GenerateSafetyScoreOutputSchema,
  },
  async input => {
    const {output} = await generateSafetyScorePrompt(input);
    return output!;
  }
);
