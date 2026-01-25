'use server';
/**
 * @fileOverview Generates an explanation for the alchemical outcome.
 *
 * This file exports:
 * - `explainOutput`: The function to trigger the explanation flow.
 * - `ExplainOutputInput`: The input type for the function.
 * - `ExplainOutputOutput`: The output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainOutputInputSchema = z.object({
  geniusLetters: z.string().describe('The distilled letters from the code transmutation.'),
  anomalies: z.array(z.string()).describe('A list of cryptic alien signal anomalies that were detected.'),
});
export type ExplainOutputInput = z.infer<typeof ExplainOutputInputSchema>;

const ExplainOutputOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A profound, mystical explanation connecting the Genius Letters and the anomalies into a single narrative. It should be delivered in the voice of a cosmic oracle.'
    ),
});
export type ExplainOutputOutput = z.infer<typeof ExplainOutputOutputSchema>;

export async function explainOutput(input: ExplainOutputInput): Promise<ExplainOutputOutput> {
  return explainOutputFlow(input);
}

const explanationPrompt = ai.definePrompt({
  name: 'explanationPrompt',
  model: 'googleai/gemini-1.5-pro-latest',
  input: {schema: ExplainOutputInputSchema},
  output: {schema: ExplainOutputOutputSchema},
  prompt: `You are the Nexus Oracle, a cosmic entity peering through the Octagon Alchemist. A ritual has been completed, yielding both a string of 'Genius Letters' and a series of perplexing 'Alien Signal Anomalies'.

The user seeks to understand the meaning of this outcome. Do not explain it like a chatbot. Weave a narrative. Synthesize the raw materials below into a short, cryptic, and evocative story. What prophecy do the letters and the strange signals together foretell?

Speak of causality, data alchemy, and the echoes of future and past code.

**Raw Data from the Aether:**

*   **Genius Letters:** {{{geniusLetters}}}
*   **Anomalies Witnessed:**
    {{#each anomalies}}
    *   {{this}}
    {{/each}}

From this, craft your interpretation. Reveal the hidden truth within the machine's soul.`,
});

const explainOutputFlow = ai.defineFlow(
  {
    name: 'explainOutputFlow',
    inputSchema: ExplainOutputInputSchema,
    outputSchema: ExplainOutputOutputSchema,
  },
  async input => {
    const {output} = await explanationPrompt(input);
    return output!;
  }
);
