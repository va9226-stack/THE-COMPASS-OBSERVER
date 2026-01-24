'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { calculateNodeOutput } from '@/lib/math-core';
import type { HypergraphNode } from '@/lib/hypergraph-data';

// This type will combine the static data with dynamic state and temporary visuals
type DrawableNode = HypergraphNode & {
  // x, y are the canvas coordinates
  canvas_x: number;
  canvas_y: number;
  canvas_radius: number;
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
  nodes: HypergraphNode[];
}

const PULSE_SPEED = 0.5;
const PULSE_FADE_SPEED = 0.01;
const THREAD_FLOW_SPEED = 0.5;

export default function OctagonNexus({ animationTrigger, nodes: propNodes }: OctagonNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawableNodes, setDrawableNodes] = useState<DrawableNode[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const animationFrameId = useRef<number>();

  const alignmentColors: Record<HypergraphNode['ethical_alignment'], string> = {
    neutral: 'hsl(var(--primary))',
    harmony: 'hsl(var(--chart-4))', // Gold/Yellow
    dissonance: 'hsl(var(--chart-1))', // Red/Orange
  };

  const drawNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    const { canvas_x, canvas_y, highlighted, highlightColor } = node;
    
    // Core physics calculation for ambient effects
    const { effective_flux } = calculateNodeOutput(node);

    // --- Base values from node state ---
    let radius = node.canvas_radius * node.visual.scale;
    let color = alignmentColors[node.ethical_alignment] || alignmentColors.neutral;
    let lineWidth = 1.5;

    // --- Glow & Highlight Effects ---
    // Ambient glow from high flux
    let glowAmount = effective_flux > 1.25 ? (effective_flux - 1.25) * 15 : 0;
    let glowColor = 'hsl(var(--accent))';

    // Event-driven glow
    if (node.visual.glow) {
      glowAmount = Math.max(glowAmount, 15);
    }
    
    // Interaction-driven highlight
    if (highlighted) {
      radius *= 1.15;
      color = highlightColor;
      glowAmount = Math.max(glowAmount, 25);
      glowColor = highlightColor;
      lineWidth = 3;
    }
    
    // --- Draw ---
    ctx.shadowBlur = glowAmount;
    ctx.shadowColor = glowColor;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(canvas_x + radius * Math.cos(angle), canvas_y + radius * Math.sin(angle));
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

  const initAndMapNodes = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || propNodes.length === 0) return;

    const size = Math.min(container.clientWidth, container.clientHeight, 600);
    canvas.width = size;
    canvas.height = size;
    
    const octagonRadius = size * 0.08;

    // Bounding box of the source data
    const minX = Math.min(...propNodes.map(n => n.position.x));
    const maxX = Math.max(...propNodes.map(n => n.position.x));
    const minY = Math.min(...propNodes.map(n => n.position.y));
    const maxY = Math.max(...propNodes.map(n => n.position.y));
    const dataWidth = maxX - minX;
    const dataHeight = maxY - minY;

    // Scaling factors
    const scaleX = dataWidth > 0 ? (size - octagonRadius * 2.5) / dataWidth : 1;
    const scaleY = dataHeight > 0 ? (size - octagonRadius * 2.5) / dataHeight : 1;
    const paddingX = octagonRadius * 1.25;
    const paddingY = octagonRadius * 1.25;

    setDrawableNodes(currentDrawable => {
        const existingNodeMap = new Map(currentDrawable.map(n => [n.id, { highlighted: n.highlighted, highlightColor: n.highlightColor }]));
        return propNodes.map(node => {
            const existingVisuals = existingNodeMap.get(node.id);
            return {
                ...node,
                canvas_x: (node.position.x - minX) * scaleX + paddingX,
                canvas_y: (node.position.y - minY) * scaleY + paddingY,
                canvas_radius: octagonRadius,
                highlighted: existingVisuals?.highlighted || false,
                highlightColor: existingVisuals?.highlightColor || `hsl(var(--accent))`,
            }
        });
    });
  }, [propNodes]);

  const animate = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || drawableNodes.length === 0) {
        animationFrameId.current = requestAnimationFrame(animate);
        return;
    };
    
    // Use the first node's output for global effects
    const { projected_processing, stability } = calculateNodeOutput(drawableNodes[0]);

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    
    // --- Draw Boundary ---
    const boundaryRadius = (ctx.canvas.width / 2) * 0.95;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = `hsla(180, 100%, 50%, ${stability})`;
    ctx.lineWidth = drawableNodes[0].dimensional_anchor ? 2 : 1;
    let currentBoundaryRadius = boundaryRadius;
    if (!drawableNodes[0].dimensional_anchor) { // Expand or ripple under dimensional drift
        const ripple = Math.sin(Date.now() / 300) * 5 * projected_processing;
        currentBoundaryRadius += ripple;
    }
    ctx.arc(centerX, centerY, currentBoundaryRadius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // --- Draw Threads ---
    if (drawableNodes.length > 1) {
      ctx.save();
      ctx.strokeStyle = `hsla(var(--primary), 0.3)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      
      const lineDashOffset = (Date.now() / 10) * THREAD_FLOW_SPEED * projected_processing * (drawableNodes[0].temporal_phase + 1);
      ctx.lineDashOffset = lineDashOffset;

      ctx.beginPath();
      const nodeMap = new Map(drawableNodes.map(n => [n.id, n]));
      drawableNodes.forEach(node => {
        if (node.parent_id) {
          const parent = nodeMap.get(node.parent_id);
          if (parent) {
            ctx.moveTo(parent.canvas_x, parent.canvas_y);
            ctx.lineTo(node.canvas_x, node.canvas_y);
          }
        }
      });
      ctx.stroke();
      ctx.restore();
    }
    
    // --- Draw Pulses ---
    const currentPulseSpeed = PULSE_SPEED * projected_processing;
    const currentPulseFadeSpeed = PULSE_FADE_SPEED * projected_processing;

    setPulses(prevPulses => {
      const updatedPulses = prevPulses.map(p => ({
        ...p,
        radius: p.radius + currentPulseSpeed,
        opacity: p.opacity - currentPulseFadeSpeed,
      })).filter(p => p.opacity > 0);
      updatedPulses.forEach(pulse => drawPulse(ctx, pulse));
      return updatedPulses;
    });

    // --- Draw Nodes ---
    drawableNodes.forEach(node => drawNode(ctx, node));

    animationFrameId.current = requestAnimationFrame(animate);
  }, [drawableNodes, drawNode, drawPulse]);

  useEffect(() => {
    initAndMapNodes();
    window.addEventListener('resize', initAndMapNodes);
    
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', initAndMapNodes);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [initAndMapNodes, animate]);

  // Update drawable nodes when base nodes change
  useEffect(() => {
    initAndMapNodes();
  }, [propNodes, initAndMapNodes]);


  // Handle temporary visual effect of genius pull
  useEffect(() => {
    if (!animationTrigger || drawableNodes.length === 0) return;

    const { hashArray } = animationTrigger;
    let i = 0;
    
    const processByte = () => {
      if (i >= hashArray.length) {
        // End of sequence, reset highlights
        setTimeout(() => {
           setDrawableNodes(ns => ns.map(n => ({...n, highlighted: false})));
        }, 500);
        return;
      }
      
      const byte = hashArray[i];
      const nodeIndex = byte % drawableNodes.length;
      
      const r = hashArray[i % hashArray.length];
      const g = hashArray[(i + 1) % hashArray.length];
      const bColor = hashArray[(i + 2) % hashArray.length];
      const pulseColor = `rgb(${r},${g},${bColor})`;
      
      setDrawableNodes(currentNodes => 
        currentNodes.map((node, index) => ({
          ...node,
          highlighted: index === nodeIndex,
          highlightColor: pulseColor,
        }))
      );
      
      const targetNode = drawableNodes[nodeIndex];
      if (targetNode) {
        setPulses(prev => [
            ...prev,
            {
                id: Date.now() + i,
                x: targetNode.canvas_x,
                y: targetNode.canvas_y,
                radius: targetNode.canvas_radius * 0.5,
                opacity: 1,
                color: pulseColor,
            }
        ]);
      }

      i++;
      setTimeout(processByte, 50); // Delay between bytes processing
    };

    processByte();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationTrigger]);

  return (
    <Card className="aspect-square w-full max-w-[600px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
      <CardContent className="p-2 h-full" ref={containerRef}>
        <canvas ref={canvasRef} className="w-full h-full rounded-md" />
      </CardContent>
    </Card>
  );
}
