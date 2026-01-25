'use server';

import { generateAlienSignalAnomaly } from '@/ai/flows/generate-alien-signal-anomaly';
import type { GenerateAlienSignalAnomalyOutput } from '@/ai/flows/generate-alien-signal-anomaly';
import { explainOutput } from '@/ai/flows/explain-output-flow';
import type { ExplainOutputOutput } from '@/ai/flows/explain-output-flow';

export async function triggerAnomalyGeneration(digest: string, anomalyCount: number): Promise<GenerateAlienSignalAnomalyOutput | null> {
  try {
    const result = await generateAlienSignalAnomaly({ codeDigest: digest, anomalyCount });
    return result;
  } catch (error) {
    console.error('Failed to generate anomaly:', error);
    return { anomalyMessages: ["The void is silent. The signal was lost to cosmic noise."] };
  }
}

export async function triggerExplanation(geniusLetters: string, anomalies: string[]): Promise<ExplainOutputOutput | null> {
  if (!geniusLetters && anomalies.length === 0) {
    return { explanation: "There is nothing to interpret. The aether is calm." };
  }
  try {
    const result = await explainOutput({ geniusLetters, anomalies });
    return result;
  } catch (error) {
    console.error('Failed to generate explanation:', error);
    return { explanation: "The Oracle is veiled in static. The meaning is lost to the cosmic winds." };
  }
}
