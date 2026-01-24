// src/ai/flows/generate-alien-signal-anomaly.ts
'use server';
/**
 * @fileOverview Generates an alien signal anomaly based on digested code data.
 *
 * This file exports:
 * - `generateAlienSignalAnomaly`: The function to trigger the anomaly generation flow.
 * - `GenerateAlienSignalAnomalyInput`: The input type for the function.
 * - `GenerateAlienSignalAnomalyOutput`: The output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAlienSignalAnomalyInputSchema = z.object({
  codeDigest: z.string().describe('A digested code string, such as a SHA-256 hash.'),
});
export type GenerateAlienSignalAnomalyInput = z.infer<typeof GenerateAlienSignalAnomalyInputSchema>;

const GenerateAlienSignalAnomalyOutputSchema = z.object({
  anomalyMessage: z.string().describe('A message describing the generated anomaly.'),
});
export type GenerateAlienSignalAnomalyOutput = z.infer<typeof GenerateAlienSignalAnomalyOutputSchema>;

export async function generateAlienSignalAnomaly(input: GenerateAlienSignalAnomalyInput): Promise<GenerateAlienSignalAnomalyOutput> {
  return generateAlienSignalAnomalyFlow(input);
}

const anomalyPrompt = ai.definePrompt({
  name: 'anomalyPrompt',
  input: {schema: GenerateAlienSignalAnomalyInputSchema},
  output: {schema: GenerateAlienSignalAnomalyOutputSchema},
  prompt: `You are an alien intelligence observing human-generated code.
  Based on the following code digest, create a short, evocative message describing an anomaly that has occurred.
  The anomaly should be unexpected and interesting, reflecting the nature of the code.
  Code Digest: {{{codeDigest}}}`,
});

const generateAlienSignalAnomalyFlow = ai.defineFlow(
  {
    name: 'generateAlienSignalAnomalyFlow',
    inputSchema: GenerateAlienSignalAnomalyInputSchema,
    outputSchema: GenerateAlienSignalAnomalyOutputSchema,
  },
  async input => {
    const {output} = await anomalyPrompt(input);
    return output!;
  }
);
