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
  baseColor: string;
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
    harmony: 'hsl(var(--chart-2))', // Green
    dissonance: 'hsl(var(--chart-1))', // Red/Orange
  };

  const drawOctagon = useCallback((ctx: CanvasRenderingContext2D, octagon: DrawableNode, currentFluxState: FluxState) => {
    const { x, y, radius: baseRadius, highlighted, highlightColor, baseColor } = octagon;
    const { flux_level } = currentFluxState;
    
    // HYPERGRAPH physics: density/Information_Mass -> node size based on flux
    let radius = baseRadius;
    if (highlighted) {
      radius *= 1.15;
    }
    // fluxPulse effect
    if (flux_level > 1.5) {
        radius *= 1.0 + (flux_level - 1.5) * 0.2;
    }

    // fluxPulse glow
    if (flux_level > 1.7) {
        ctx.shadowBlur = (flux_level - 1.7) * 20;
        ctx.shadowColor = 'hsl(var(--accent))';
    } else {
        ctx.shadowBlur = 0;
    }

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
    ctx.closePath();

    // HYPERGRAPH physics: gravity/Significance_Pull -> line width and fill
    if (highlighted) {
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = Math.max(2, 1 + (flux_level - 1.21) * 2.5);
      ctx.fillStyle = `${highlightColor}33`; // Faint fill
      ctx.fill();
    } else {
      // ethicalGlow effect is handled by baseColor
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = flux_level > 1.5 ? 2 : 1; // Thicker lines for non-highlighted nodes in high flux
    }
    ctx.stroke();
    
    // Reset shadow for other elements
    ctx.shadowBlur = 0;
  }, []);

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
    const dataWidth = 700;
    const dataHeight = 600;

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
        baseColor: alignmentColors[node.ethical_alignment] || alignmentColors.neutral,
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
    nodes.forEach(octagon => drawOctagon(ctx, octagon, fluxState));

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
            baseColor: alignmentColors[coreState.ethicalAlignment],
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
