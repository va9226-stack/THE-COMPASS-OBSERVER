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

const alignments: HypergraphNode['ethical_alignment'][] = ['neutral', 'harmony', 'dissonance'];

/**
 * Apply flux events to a node's metrics. This function modifies the node in place.
 */
export function applyFluxEvent(node: HypergraphNode, event: FluxEvent): void {
  // Reset transient visual effects before applying new ones
  node.visual.glow = false;

  switch (event.type) {
    case 'engage_flux':
      node.flux_level += 0.1 * node.processing_multiplier;
      node.visual.glow = true;
      break;
    case 'temporal_shift':
      const direction = event.direction ?? 'forward';
      node.temporal_phase += direction === 'forward' ? 0.1 : -0.1;
      // Scale is now driven by temporal phase
      node.visual.scale = 1 + Math.abs(node.temporal_phase) * 0.5;
      break;
    case 'reality_flux_burst':
      const intensity = event.intensity ?? 1.0;
      node.processing_multiplier *= intensity;
      node.flux_level *= intensity;
      node.visual.glow = true;
      break;
    case 'flux_overload':
      node.flux_level = 2.42;
      node.processing_multiplier *= 3.0;
      node.visual.glow = true;
      node.visual.scale = 1.5;
      break;
    case 'dimensional_anchor_toggle':
      node.dimensional_anchor = !node.dimensional_anchor;
      break;
  }
}

/**
 * Apply Conscientiousness Core events to a node's metrics. This function modifies the node in place.
 */
export function applyConscienceEvent(node: HypergraphNode, event: ConscienceEvent): void {
  switch (event.type) {
    case 'engage_beacon':
      node.flux_level = Math.min(node.flux_level, 1.21);
      node.temporal_phase = 0.0;
      node.ethical_alignment = 'harmony';
      node.processing_multiplier = 1.0;
      node.visual.glow = false;
      node.visual.scale = 1.0;
      break;
    case 'reinforce_values':
        const currentIndex = alignments.indexOf(node.ethical_alignment);
        const nextIndex = (currentIndex + 1) % alignments.length;
        node.ethical_alignment = alignments[nextIndex];
      break;
    case 'ethical_drift_resistance':
      if (event.engaged) {
        node.temporal_phase *= 0.5;
        node.processing_multiplier = Math.min(node.processing_multiplier, 1.2);
        node.visual.scale = 1 + Math.abs(node.temporal_phase) * 0.5; // Recalculate scale
      }
      break;
  }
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
  let flux_mod = node.flux_level * (1 + node.temporal_phase);
  if (node.ethical_alignment === 'harmony') {
    flux_mod *= 0.9; // ethical damping
  } else if (node.ethical_alignment === 'dissonance') {
    flux_mod *= 1.1; // ethical amplification
  }

  const stability = node.dimensional_anchor ? 1.0 : 0.8;
  const projected_processing = node.processing_multiplier * stability;

  return {
    effective_flux: flux_mod,
    projected_processing: projected_processing,
    stability: stability,
  };
}
