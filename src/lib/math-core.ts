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

const alignments: HypergraphNode['metrics']['ethical_alignment'][] = ['neutral', 'harmony', 'dissonance'];

/**
 * Applies a single, discrete flux event from user controls. This function modifies the node in place.
 */
export function applyFluxEvent(node: HypergraphNode, event: FluxEvent): void {
  switch (event.type) {
    case 'engage_flux':
      node.metrics.flux_level += 0.1 * node.metrics.processing_multiplier;
      break;
    case 'temporal_shift':
      const direction = event.direction ?? 'forward';
      node.metrics.temporal_phase += direction === 'forward' ? 0.1 : -0.1;
      break;
    case 'reality_flux_burst':
      const intensity = event.intensity ?? 1.0;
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
        const currentIndex = alignments.indexOf(node.metrics.ethical_alignment);
        const nextIndex = (currentIndex + 1) % alignments.length;
        node.metrics.ethical_alignment = alignments[nextIndex];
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
  // Probabilistic mutation of temporal_phase
  const temporalDelta = (Math.random() - 0.5) * 0.05 * fluxFactor;
  node.metrics.temporal_phase += temporalDelta;

  // Mutation of processing_multiplier
  if (Math.random() < 0.1) {
    node.metrics.processing_multiplier *= 1 + (Math.random() - 0.5) * 0.05 * fluxFactor;
  }

  // Flux level mutation
  if (Math.random() < 0.2) {
    node.metrics.flux_level += (Math.random() - 0.5) * 0.02 * fluxFactor;
  }

  // Ethical influence pulls mutation toward stability
  if (node.metrics.ethical_alignment === 'harmony') {
    node.metrics.temporal_phase *= 0.98 * ethicsFactor;
    node.metrics.flux_level = Math.max(1.1, node.metrics.flux_level * 0.99);
  }
  
  if (node.metrics.ethical_alignment === 'dissonance') {
      node.metrics.temporal_phase *= 1.02;
      node.metrics.flux_level *= 1.01;
  }

  // AGENTS MODE: Orbital mechanics
  if (mode === 'agents') {
    const rotationSpeed = node.visual.rotation_speed || 0.001;
    const temporalInfluence = 1 + node.metrics.temporal_phase * 0.1;
    node.angle = (node.angle || 0) + rotationSpeed * fluxFactor * temporalInfluence;
  }

  // Clamp values to prevent runaway simulation
  node.metrics.flux_level = Math.max(0.5, Math.min(node.metrics.flux_level, 3.0));
  node.metrics.temporal_phase = Math.max(-2.0, Math.min(node.metrics.temporal_phase, 2.0));
  node.metrics.processing_multiplier = Math.max(0.5, Math.min(node.metrics.processing_multiplier, 4.0));

  // Visual update
  node.visual.scale = 1 + Math.abs(node.metrics.temporal_phase) * 0.2;
  node.visual.glow = node.metrics.flux_level > 1.35;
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
  if (node.metrics.ethical_alignment === 'harmony') {
    flux_mod *= 0.9; // ethical damping
  } else if (node.metrics.ethical_alignment === 'dissonance') {
    flux_mod *= 1.1; // ethical amplification
  }

  const stability = node.metrics.dimensional_anchor ? 1.0 : 0.8;
  const projected_processing = node.metrics.processing_multiplier * stability;

  return {
    effective_flux: flux_mod,
    projected_processing: projected_processing,
    stability: stability,
  };
}

    