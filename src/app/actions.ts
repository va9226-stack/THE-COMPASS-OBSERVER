'use server';

import { generateAlienSignalAnomaly } from '@/ai/flows/generate-alien-signal-anomaly';
import type { GenerateAlienSignalAnomalyOutput } from '@/ai/flows/generate-alien-signal-anomaly';

export async function triggerAnomalyGeneration(digest: string): Promise<GenerateAlienSignalAnomalyOutput | null> {
  try {
    const result = await generateAlienSignalAnomaly({ codeDigest: digest });
    return result;
  } catch (error) {
    console.error('Failed to generate anomaly:', error);
    return { anomalyMessage: "The void is silent. The signal was lost to cosmic noise." };
  }
}
