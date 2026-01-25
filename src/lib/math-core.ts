'use client';

import type { HypergraphNode } from '@/lib/hypergraph-data';

export type FluxEvent = {
    type: 'engage_flux' | 'temporal_shift' | 'reality_flux_burst' | 'flux_overload' | 'dimensional_anchor_toggle';
    direction?: 'forward' | 'backward';
    intensity?: number;
};

export type ConscienceEvent = {
    type: 'engage_beacon' | 'reinforce_values' | 'ethical_drift_resistance';
    engaged?: boolean;
};

export type SimulationMode = 'statues' | 'agents';

export type SigilStateVector = {
  flux_level: number;
  temporal_phase: number;
  processing_multiplier: number;
  reality_coherence: number;
  ethical_alignment: 'neutral' | 'good' | 'harmony';
  integrity_score: number;
};

/**
 * Decodes a sigil (byte array) into a deterministic system state vector.
 */
export function projectStateFromSigil(sigil: number[]): SigilStateVector {
  const getByte = (index: number) => sigil.length > index ? sigil[index] : 0;

  const flux_level = 1.0 + (getByte(0) / 255) * 2.0;
  const temporal_phase = ((getByte(1) / 255) * 4) - 2; // Map to [-2, 2]
  const processing_multiplier = 0.5 + (getByte(2) / 255) * 2.5;
  const reality_coherence = 0.7 + (getByte(3) / 255) * 0.3;

  const ethical_alignment_val = getByte(4) / 255;
  const ethical_alignment: HypergraphNode['metrics']['ethical_alignment'] =
    ethical_alignment_val < 0.33 ? 'neutral' : ethical_alignment_val < 0.66 ? 'good' : 'harmony';

  const integrity_score = getByte(5) / 255;

  return {
    flux_level,
    temporal_phase,
    processing_multiplier,
    reality_coherence,
    ethical_alignment,
    integrity_score,
  };
}


/**
 * Applies a single, discrete flux event from user controls. This function modifies the node in place.
 */
export function applyFluxEvent(node: HypergraphNode, event: FluxEvent): void {
  const intensity = event.intensity || 1.0;
  switch (event.type) {
    case 'engage_flux':
      node.metrics.flux_level += 0.1 * intensity;
      break;
    case 'temporal_shift':
      const direction = event.direction ?? 'forward';
      node.metrics.temporal_phase += direction === 'forward' ? 0.1 : -0.1;
      break;
    case 'reality_flux_burst':
      node.metrics.processing_multiplier *= intensity;
      node.metrics.flux_level *= intensity;
      break;
    case 'flux_overload':
      node.metrics.flux_level = 2.42;
      node.metrics.processing_multiplier *= 3.0;
      break;
    case 'dimensional_anchor_toggle':
      node.metrics.dimensional_anchor = !node.metrics.dimensional_anchor;
      break;
  }
}

/**
 * Applies a single, discrete Conscientiousness Core event. This function modifies the node in place.
 */
export function applyConscienceEvent(node: HypergraphNode, event: ConscienceEvent): void {
  switch (event.type) {
    case 'engage_beacon':
      node.metrics.flux_level = 1.21;
      node.metrics.temporal_phase = 0.0;
      node.metrics.ethical_alignment = 'harmony';
      node.metrics.processing_multiplier = 1.0;
      break;
    case 'reinforce_values':
      node.metrics.ethical_alignment = 'good';
      break;
    case 'ethical_drift_resistance':
      if (event.engaged) {
        node.metrics.temporal_phase *= 0.5;
        node.metrics.processing_multiplier = Math.min(node.metrics.processing_multiplier, 1.2);
      }
      break;
  }
}

/**
 * Applies continuous, probabilistic mutations to a node's state over time.
 * Also updates the visual properties based on the new state.
 */
export function mutateNode(node: HypergraphNode, fluxFactor: number, ethicsFactor: number, mode: SimulationMode, allNodes: HypergraphNode[]) {
    // In 'statues' mode, nodes are static and do not orbit.
    if (mode === 'agents' && node.visual.floating && node.angle !== undefined) {
        node.angle += node.visual.rotation_speed;
    }

  // --- Observer Effect ---
  // The act of observation subtly modulates the system's state.
  const OBSERVER_FLUX_SCALE = 0.02;
  const OBSERVER_TEMPORAL_SCALE = 0.01;
  const OBSERVER_ETHICS_SCALE = 0.005;

  // Probabilistic mutation of temporal_phase
  const temporalDelta = (Math.random() - 0.5) * 0.05 * fluxFactor;
  node.metrics.temporal_phase += temporalDelta;
  // Observer influence on temporal_phase
  node.metrics.temporal_phase += (Math.random() - 0.5) * OBSERVER_TEMPORAL_SCALE * fluxFactor;

  // Mutation of processing_multiplier
  if (Math.random() < 0.1) {
    node.metrics.processing_multiplier *= 1 + (Math.random() - 0.5) * 0.05 * fluxFactor;
  }

  // Flux level mutation
  if (Math.random() < 0.2) {
    node.metrics.flux_level += (Math.random() - 0.5) * 0.02 * fluxFactor;
  }
  // Observer influence on flux_level
  node.metrics.flux_level += (Math.random() - 0.5) * OBSERVER_FLUX_SCALE * fluxFactor;


  // Ethical influence pulls mutation toward stability
  if (node.metrics.ethical_alignment === 'good' || node.metrics.ethical_alignment === 'harmony') {
    node.metrics.temporal_phase *= 0.98 * ethicsFactor;
    node.metrics.flux_level = Math.max(1.1, node.metrics.flux_level * 0.99);
  }

  // Observer influence on ethical_alignment
  if (Math.random() < OBSERVER_ETHICS_SCALE * ethicsFactor) {
      const alignments: Array<HypergraphNode['metrics']['ethical_alignment']> = ['neutral', 'good', 'harmony'];
      const currentIndex = alignments.indexOf(node.metrics.ethical_alignment);
      if (currentIndex !== -1) {
          const move = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
          const newIndex = Math.max(0, Math.min(alignments.length - 1, currentIndex + move));
          node.metrics.ethical_alignment = alignments[newIndex];
      }
  }
  
  // Visuals are derived from metrics
  node.visual.scale = 1 + Math.abs(node.metrics.temporal_phase) * 0.4;
  node.visual.glow = node.metrics.flux_level > 1.3;

  // Clamp values to prevent runaway simulation
  node.metrics.flux_level = Math.max(0.5, Math.min(node.metrics.flux_level, 3.0));
  node.metrics.temporal_phase = Math.max(-2.0, Math.min(node.metrics.temporal_phase, 2.0));
  node.metrics.processing_multiplier = Math.max(0.5, Math.min(node.metrics.processing_multiplier, 4.0));
}


type NodeOutput = {
    effective_flux: number;
    projected_processing: number;
    stability: number;
};

/**
 * Core math to project augmentation effects from a node's current state.
 * Returns a dictionary of actionable metrics.
 */
export function calculateNodeOutput(node: HypergraphNode): NodeOutput {
  let flux_mod = node.metrics.flux_level * (1 + node.metrics.temporal_phase);
  if (node.metrics.ethical_alignment === 'good' || node.metrics.ethical_alignment === 'harmony') {
    flux_mod *= 0.9; // ethical damping
  }

  const stability = node.metrics.dimensional_anchor ? 1.0 : (node.metrics.reality_coherence ?? 0.8);
  const projected_processing = node.metrics.processing_multiplier * stability;

  return {
    effective_flux: flux_mod,
    projected_processing: projected_processing,
    stability: stability,
  };
}
