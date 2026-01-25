'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { calculateNodeOutput, mutateNode } from '@/lib/math-core';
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
const GHOST_UPDATE_INTERVAL = 500; // ms
const MAX_FUTURE_STEPS = 5;


export default function OctagonNexus({ animationTrigger, nodes: propNodes }: OctagonNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawableNodes, setDrawableNodes] = useState<DrawableNode[]>([]);
  const [ghosts, setGhosts] = useState<DrawableNode[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const animationFrameId = useRef<number>();
  const lastGhostUpdateTime = useRef<number>(0);

  const drawableNodesRef = useRef(drawableNodes);
  drawableNodesRef.current = drawableNodes;

  const alignmentColors: Record<HypergraphNode['metrics']['ethical_alignment'], string> = {
    neutral: 'hsl(var(--primary))',
    harmony: 'hsl(var(--chart-4))', // Gold/Yellow
    dissonance: 'hsl(var(--chart-1))', // Red/Orange
  };

  const drawGhostNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    ctx.save();
    ctx.globalAlpha = node.visual.opacity || 0.4;
    ctx.beginPath();
    const radius = node.canvas_radius * (node.visual.scale || 1);
     for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(node.canvas_x + radius * Math.cos(angle), node.canvas_y + radius * Math.sin(angle));
    }
    ctx.closePath();
    ctx.strokeStyle = alignmentColors[node.metrics.ethical_alignment];
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }, [alignmentColors]);

  const drawNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    const { canvas_x, canvas_y, highlighted, highlightColor } = node;
    
    const { effective_flux } = calculateNodeOutput(node);

    let radius = node.canvas_radius * node.visual.scale;
    let color = alignmentColors[node.metrics.ethical_alignment] || alignmentColors.neutral;
    let lineWidth = 1.5;

    let glowAmount = effective_flux > 1.25 ? (effective_flux - 1.25) * 15 : 0;
    let glowColor = 'hsl(var(--accent))';

    if (node.visual.glow) {
      glowAmount = Math.max(glowAmount, 15);
    }
    
    if (highlighted) {
      radius *= 1.15;
      color = highlightColor;
      glowAmount = Math.max(glowAmount, 25);
      glowColor = highlightColor;
      lineWidth = 3;
    }
    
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

    // Draw Firebase Logo for the capital district node
    if (node.node_type === 'capital_district' && node.visual.logo) {
      ctx.save();
      ctx.translate(canvas_x, canvas_y);
      const logoScale = radius * 0.02; 
      ctx.scale(logoScale, logoScale);
      
      // Draw stylized Firebase logo (3 parts)
      ctx.beginPath();
      ctx.moveTo(-16.93, 23.99);
      ctx.lineTo(4.4, 3.48);
      ctx.lineTo(4.4, -9.05);
      ctx.closePath();
      ctx.fillStyle = "hsl(var(--chart-4) / 0.7)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(27.4, -14.94);
      ctx.lineTo(4.4, -9.05);
      ctx.lineTo(4.4, 3.48);
      ctx.lineTo(16.42, -3.58);
      ctx.closePath();
      ctx.fillStyle = "hsl(var(--chart-1) / 0.9)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(27.4, -14.94);
      ctx.lineTo(16.42, -3.58);
      ctx.lineTo(4.4, 3.48);
      ctx.lineTo(4.4, 3.48);
      ctx.lineTo(4.4, 3.48);
      ctx.lineTo(4.4, -9.05);
      ctx.lineTo(27.4, -14.94);
      ctx.closePath();
      ctx.fillStyle = "hsl(var(--primary) / 0.8)";
      ctx.fill();

      ctx.restore();
    }
    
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
    
    const octagonRadius = size * 0.05;

    const minX = Math.min(...propNodes.map(n => n.position.x));
    const maxX = Math.max(...propNodes.map(n => n.position.x));
    const minY = Math.min(...propNodes.map(n => n.position.y));
    const maxY = Math.max(...propNodes.map(n => n.position.y));
    const dataWidth = maxX - minX;
    const dataHeight = maxY - minY;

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

  const updateGhostNodes = useCallback((nodes: DrawableNode[]) => {
    const allGhosts: DrawableNode[] = [];
    nodes.forEach(node => {
        let tempNode = JSON.parse(JSON.stringify(node));
        for (let i = 0; i < MAX_FUTURE_STEPS; i++) {
            mutateNode(tempNode, 0.5, 0.7, 'statues', nodes);
            
            const ghostDrawable: DrawableNode = {
                ...JSON.parse(JSON.stringify(tempNode)),
                canvas_x: node.canvas_x, // Use original canvas position
                canvas_y: node.canvas_y,
                canvas_radius: node.canvas_radius,
                highlighted: false,
                highlightColor: '',
                visual: {
                    ...tempNode.visual,
                    opacity: 0.4 - (i * (0.4 / MAX_FUTURE_STEPS)),
                    scale: tempNode.visual.scale * (0.8 - (i * 0.05)),
                }
            };
            allGhosts.push(ghostDrawable);
        }
    });
    setGhosts(allGhosts);
  }, []);

  const animate = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || drawableNodesRef.current.length === 0) {
        animationFrameId.current = requestAnimationFrame(animate);
        return;
    };
    
    const now = Date.now();
    if (now - lastGhostUpdateTime.current > GHOST_UPDATE_INTERVAL) {
        updateGhostNodes(drawableNodesRef.current);
        lastGhostUpdateTime.current = now;
    }
    
    const { projected_processing, stability } = calculateNodeOutput(drawableNodesRef.current[0]);

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    
    const boundaryRadius = (ctx.canvas.width / 2) * 0.95;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = `hsla(180, 100%, 50%, ${stability})`;
    ctx.lineWidth = drawableNodesRef.current.some(n => n.metrics.dimensional_anchor) ? 2 : 1;
    let currentBoundaryRadius = boundaryRadius;
    if (!drawableNodesRef.current.every(n => n.metrics.dimensional_anchor)) { 
        const ripple = Math.sin(Date.now() / 300) * 5 * projected_processing;
        currentBoundaryRadius += ripple;
    }
    ctx.arc(centerX, centerY, currentBoundaryRadius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    if (drawableNodesRef.current.length > 1) {
      ctx.save();
      ctx.strokeStyle = `hsla(var(--primary), 0.3)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      
      const lineDashOffset = (Date.now() / 10) * THREAD_FLOW_SPEED * projected_processing * (drawableNodesRef.current[0].metrics.temporal_phase + 1);
      ctx.lineDashOffset = lineDashOffset;

      ctx.beginPath();
      const nodeMap = new Map(drawableNodesRef.current.map(n => [n.id, n]));
      drawableNodesRef.current.forEach(node => {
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

    ghosts.forEach(ghost => drawGhostNode(ctx, ghost));
    drawableNodesRef.current.forEach(node => drawNode(ctx, node));

    animationFrameId.current = requestAnimationFrame(animate);
  }, [ghosts, drawNode, drawPulse, drawGhostNode, updateGhostNodes]);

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


  useEffect(() => {
    if (!animationTrigger || drawableNodes.length === 0) return;

    const { hashArray } = animationTrigger;
    let i = 0;
    
    const processByte = () => {
      if (i >= hashArray.length) {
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
      setTimeout(processByte, 50);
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
