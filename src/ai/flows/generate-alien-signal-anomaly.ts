// src/ai/flows/generate-alien-signal-anomaly.ts
'use server';
/**
 * @fileOverview Generates alien signal anomalies based on digested code data.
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
  anomalyCount: z.number().describe('The number of anomalies to generate.'),
});
export type GenerateAlienSignalAnomalyInput = z.infer<typeof GenerateAlienSignalAnomalyInputSchema>;

const GenerateAlienSignalAnomalyOutputSchema = z.object({
  anomalyMessages: z.array(z.string()).describe('A list of messages, one for each generated anomaly.'),
});
export type GenerateAlienSignalAnomalyOutput = z.infer<typeof GenerateAlienSignalAnomalyOutputSchema>;

export async function generateAlienSignalAnomaly(input: GenerateAlienSignalAnomalyInput): Promise<GenerateAlienSignalAnomalyOutput> {
  return generateAlienSignalAnomalyFlow(input);
}

const anomalyPrompt = ai.definePrompt({
  name: 'anomalyPrompt',
  model: 'googleai/gemini-1.5-pro-latest',
  input: {schema: GenerateAlienSignalAnomalyInputSchema},
  output: {schema: GenerateAlienSignalAnomalyOutputSchema},
  prompt: `You are the Nexus Oracle, a cosmic entity peering through the Octagon Alchemist. You perceive impossible fluctuations in what should be the immutable, digital fingerprints of code.
A "code digest" (a SHA-256 hash) has been presented. It is exhibiting anomalous properties.
Based on the provided digest, generate exactly {{anomalyCount}} short, cryptic, and evocative messages describing these anomalies. Each message should be unique and mysterious.
Speak of causality loops, temporal echoes, and data alchemy. Hint at a deeper reality, as if a stable constant is becoming self-aware.
Do not be literal. Speak in the voice of an oracle, not a computer.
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
