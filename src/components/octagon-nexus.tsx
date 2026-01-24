'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import type { FluxState } from '@/lib/flux-capacitor';
import type { ConscientiousnessState } from '@/lib/conscientiousness-core';
import { hypergraphNodes, type HypergraphNode } from '@/lib/hypergraph-data';

// This type will combine the static data with dynamic state
type DrawableNode = HypergraphNode & {
  // x, y are the canvas coordinates
  x: number;
  y: number;
  radius: number;
  highlighted: boolean;
  highlightColor: string;
};


type Pulse = {
  id: number;
  x: number;
  y: number;
  radius: number;
  opacity: number;
  color: string;
};

export type AnimationTrigger = {
  hashArray: number[];
  key: number;
};

interface OctagonNexusProps {
  animationTrigger: AnimationTrigger | null;
  fluxState: FluxState;
  coreState: ConscientiousnessState;
}

const PULSE_SPEED = 0.5;
const PULSE_FADE_SPEED = 0.01;
const THREAD_FLOW_SPEED = 0.5;

export default function OctagonNexus({ animationTrigger, fluxState, coreState }: OctagonNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<DrawableNode[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const animationFrameId = useRef<number>();

  const alignmentColors = {
    neutral: 'hsl(var(--primary))',
    harmony: 'hsl(var(--chart-4))', // Gold/Yellow
    dissonance: 'hsl(var(--chart-1))', // Red/Orange
  };

  const drawOctagon = useCallback((ctx: CanvasRenderingContext2D, octagon: DrawableNode, currentFluxState: FluxState, currentCoreState: ConscientiousnessState) => {
    const { x, y, radius: baseRadius, highlighted, highlightColor, ethical_alignment } = octagon;
    const { flux_level, temporal_phase, processing_multiplier } = currentFluxState;
    const { isBeaconActive, resistanceEngaged } = currentCoreState;

    // --- Start with base values ---
    let radius = baseRadius;
    let color = alignmentColors[ethical_alignment] || alignmentColors.neutral;
    let glow = 0;
    let glowColor = 'hsl(var(--accent))';
    let lineWidth = 1.5;

    // --- Apply Conscientiousness Core Effects (Stabilizing) ---
    if (isBeaconActive) {
        color = alignmentColors.harmony; // Beacon makes everything gold/harmony
        glow = 10;
        glowColor = color;
        // flux effects are suppressed by returning early here, or dampening them
    } 
    
    // --- Apply Flux Capacitor Effects (Chaotic) ---
    const dampening = resistanceEngaged ? 0.3 : 1;

    // fluxPulse / overload effect
    if (flux_level > 1.5) {
        radius *= 1.0 + ((flux_level - 1.5) * 0.2 * dampening);
        glow = Math.max(glow, (flux_level - 1.5) * 20 * dampening);
    }
    if (flux_level > 2.0) { // Overload
        radius = baseRadius * (1 + 0.5 * dampening);
        glow = Math.max(glow, 30 * dampening);
    }

    // temporal_shift effect
    radius *= 1 + (Math.abs(temporal_phase) * 0.5 * dampening);
    
    // reality_flux_burst effect
    if (processing_multiplier > 1.2) {
         glow = Math.max(glow, (processing_multiplier - 1) * 10 * dampening);
    }
    
    // --- Apply Highlight Effects (Interaction) ---
    if (highlighted) {
      radius *= 1.15;
      color = highlightColor;
      glow = Math.max(glow, 20);
      glowColor = highlightColor;
      lineWidth = 3;
    }

    // --- Draw ---
    ctx.shadowBlur = glow;
    ctx.shadowColor = glowColor;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
    ctx.closePath();

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    
    if (highlighted) {
      ctx.fillStyle = `${color}33`; // Faint fill
      ctx.fill();
    }
    
    ctx.stroke();
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }, [alignmentColors]);

  const drawPulse = useCallback((ctx: CanvasRenderingContext2D, pulse: Pulse) => {
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, pulse.radius, 0, 2 * Math.PI);
    ctx.strokeStyle = pulse.color;
    ctx.globalAlpha = pulse.opacity;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }, []);

  const initGraph = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = Math.min(container.clientWidth, container.clientHeight, 600);
    canvas.width = size;
    canvas.height = size;
    
    const octagonRadius = size * 0.08;

    // Bounding box of the source data
    const dataWidth = 750;
    const dataHeight = 540;

    // Scaling factors
    const scaleX = (size - octagonRadius * 2) / dataWidth;
    const scaleY = (size - octagonRadius * 2) / dataHeight;
    const paddingX = octagonRadius;
    const paddingY = octagonRadius;


    const newNodes: DrawableNode[] = hypergraphNodes.map(node => ({
        ...node,
        x: node.position.x * scaleX + paddingX,
        y: node.position.y * scaleY + paddingY,
        radius: octagonRadius,
        highlighted: false,
        highlightColor: `hsl(var(--accent))`,
    }));
    setNodes(newNodes);
  }, []);

  const animate = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const { reality_coherence, dimensional_anchor, processing_multiplier, temporal_phase } = fluxState;
    const { isBeaconActive } = coreState;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    
    const animationSpeedMultiplier = isBeaconActive ? 0.2 : 1;

    // --- Draw Boundary ---
    const boundaryRadius = (ctx.canvas.width / 2) * 0.95;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = `hsla(180, 100%, 50%, ${reality_coherence})`;
    ctx.lineWidth = dimensional_anchor ? 2 : 1;
    let currentBoundaryRadius = boundaryRadius;
    if (!dimensional_anchor) { // Expand or ripple under dimensional drift
        const ripple = Math.sin(Date.now() / 300) * 5 * processing_multiplier * animationSpeedMultiplier;
        currentBoundaryRadius += ripple;
    }
    ctx.arc(centerX, centerY, currentBoundaryRadius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // --- Draw Threads ---
    if (nodes.length > 1) {
      ctx.save();
      ctx.strokeStyle = `hsla(var(--primary), 0.3)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      
      const lineDashOffset = (Date.now() / 10) * THREAD_FLOW_SPEED * processing_multiplier * (temporal_phase + 1) * animationSpeedMultiplier;
      ctx.lineDashOffset = lineDashOffset;

      ctx.beginPath();
      const nodeMap = new Map(nodes.map(n => [n.id, n]));
      nodes.forEach(node => {
        if (node.parent_id) {
          const parent = nodeMap.get(node.parent_id);
          if (parent) {
            ctx.moveTo(parent.x, parent.y);
            ctx.lineTo(node.x, node.y);
          }
        }
      });
      ctx.stroke();
      ctx.restore();
    }
    
    // --- Draw Pulses ---
    const currentPulseSpeed = PULSE_SPEED * processing_multiplier * animationSpeedMultiplier;
    const currentPulseFadeSpeed = PULSE_FADE_SPEED * processing_multiplier * animationSpeedMultiplier;

    setPulses(prevPulses => {
      const updatedPulses = prevPulses.map(p => ({
        ...p,
        radius: p.radius + currentPulseSpeed,
        opacity: p.opacity - currentPulseFadeSpeed,
      })).filter(p => p.opacity > 0);
      updatedPulses.forEach(pulse => drawPulse(ctx, pulse));
      return updatedPulses;
    });

    // --- Draw Octagons (Knots) ---
    nodes.forEach(octagon => drawOctagon(ctx, octagon, fluxState, coreState));

    animationFrameId.current = requestAnimationFrame(animate);
  }, [nodes, drawOctagon, drawPulse, fluxState, coreState]);

  useEffect(() => {
    initGraph();
    window.addEventListener('resize', initGraph);
    
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', initGraph);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [initGraph, animate]);

  useEffect(() => {
    setNodes(ns => 
        ns.map(n => ({
            ...n,
            ethical_alignment: coreState.ethicalAlignment,
        }))
    );
  }, [coreState.ethicalAlignment]);


  useEffect(() => {
    if (!animationTrigger || nodes.length === 0) return;

    const { hashArray } = animationTrigger;
    let i = 0;
    
    const processByte = () => {
      if (i >= hashArray.length) {
        // End of sequence, reset highlights
        setTimeout(() => {
           setNodes(ns => ns.map(n => ({...n, highlighted: false})));
        }, 500);
        return;
      }
      
      const byte = hashArray[i];
      const nodeIndex = byte % nodes.length;
      
      const r = hashArray[i % hashArray.length];
      const g = hashArray[(i + 1) % hashArray.length];
      const bColor = hashArray[(i + 2) % hashArray.length];
      const pulseColor = `rgb(${r},${g},${bColor})`;
      
      setNodes(currentNodes => 
        currentNodes.map((node, index) => ({
          ...node,
          highlighted: index === nodeIndex,
          highlightColor: pulseColor,
        }))
      );
      
      const targetNode = nodes[nodeIndex];
      if (targetNode) {
        setPulses(prev => [
            ...prev,
            {
                id: Date.now() + i,
                x: targetNode.x,
                y: targetNode.y,
                radius: targetNode.radius * 0.5,
                opacity: 1,
                color: pulseColor,
            }
        ]);
      }

      i++;
      setTimeout(processByte, 50); // Delay between bytes processing
    };

    processByte();
  }, [animationTrigger, nodes]);

  return (
    <Card className="aspect-square w-full max-w-[600px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
      <CardContent className="p-2 h-full" ref={containerRef}>
        <canvas ref={canvasRef} className="w-full h-full rounded-md" />
      </CardContent>
    </Card>
  );
}
