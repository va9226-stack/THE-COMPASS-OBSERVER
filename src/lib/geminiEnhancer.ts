'use client';
import { sigilToWorldState, WorldState } from "@/lib/sigil-engine";

export type EnhancementType =
  | "flux_boost"
  | "temporal_acceleration"
  | "ethical_amplifier"
  | "visual_mutation"
  | "ghost_projection";

export interface Enhancement {
  type: EnhancementType;
  intensity?: number; // 0-1 scale for magnitude
  duration?: number; // in seconds
  targetModules?: string[]; // optional override for modules
}

export function applyEnhancement(
  world: WorldState,
  enhancement: Enhancement
): WorldState {
  if (!world) return world;

  const newWorld = JSON.parse(JSON.stringify(world));
  const { flux, conscience, visuals } = newWorld;
  const intensity = enhancement.intensity ?? 0.5;

  switch (enhancement.type) {
    case "flux_boost":
      flux.fluxLevel *= 1 + intensity;
      flux.processingMultiplier *= 1 + intensity * 0.5;
      break;

    case "temporal_acceleration":
      flux.temporalPhase += intensity * 0.1;
      break;

    case "ethical_amplifier":
      conscience.ethicalAlignment = Math.min(1, conscience.ethicalAlignment + intensity * 0.2);
      conscience.integrityScore = Math.min(1, conscience.integrityScore + intensity * 0.2);
      break;

    case "visual_mutation":
      visuals.gravityDefiance += intensity * 0.1;
      visuals.orbitalRadius += intensity * 5;
      visuals.cityEmergenceRate += intensity * 0.05;
      break;

    case "ghost_projection":
      if (!newWorld.futureStates) newWorld.futureStates = [];
      const ghost = JSON.parse(JSON.stringify(world));
      ghost.visuals.opacity = 0.3;
      ghost.flux.temporalPhase += intensity * 0.05;
      newWorld.futureStates.push(ghost);
      if (newWorld.futureStates.length > 10) {
        newWorld.futureStates.shift(); // Keep the array from growing indefinitely
      }
      break;
  }

  return newWorld;
}
