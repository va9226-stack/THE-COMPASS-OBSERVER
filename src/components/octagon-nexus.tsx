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
const GHOST_UPDATE_INTERVAL = 500; // ms
const MAX_FUTURE_STEPS = 7;


export default function OctagonNexus({ animationTrigger, nodes: propNodes }: OctagonNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const animationFrameId = useRef<number>();
  const lastGhostUpdateTime = useRef<number>(0);

  // Refs to hold dynamic animation state without triggering re-renders
  const drawableNodesRef = useRef<DrawableNode[]>([]);
  const ghostNodesRef = useRef<DrawableNode[]>([]);
  const nodeAnglesRef = useRef<{[id: string]: number}>({});


  const alignmentColors: Record<HypergraphNode['metrics']['ethical_alignment'], string> = {
    neutral: 'hsl(var(--primary))',
    good: 'hsl(var(--chart-4))',
  };

  // Initialize angles when nodes are first provided
  useEffect(() => {
    if (propNodes.length > 0 && Object.keys(nodeAnglesRef.current).length === 0) {
      const newAngles: {[id: string]: number} = {};
      propNodes.forEach(node => {
        newAngles[node.id] = node.angle || 0;
      });
      nodeAnglesRef.current = newAngles;
    }
  }, [propNodes]);

  const calculateCanvasPosition = useCallback((
    node: HypergraphNode,
    angle: number,
    size: number,
    centerX: number,
    centerY: number
  ): { x: number; y: number } => {
    const baseRadius = size * 0.1;
    const ringRadius = baseRadius + (node.ring * (size * 0.15));
    
    return {
      x: centerX + ringRadius * Math.cos(angle),
      y: centerY + ringRadius * Math.sin(angle),
    };
  }, []);

  const drawGhostNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    ctx.save();
    ctx.globalAlpha = node.visual.opacity || 0.35;
    ctx.beginPath();
    const radius = node.canvas_radius * (node.visual.scale || 1) * 0.7;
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

    if (node.node_type === 'capital_district') {
      ctx.save();
      ctx.translate(canvas_x, canvas_y);
      const logoScale = radius * 0.02; 
      ctx.scale(logoScale, logoScale);
      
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

  const remapAndDrawNodes = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || propNodes.length === 0) return;

    const size = Math.min(container.clientWidth, container.clientHeight, 800);
    if(canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
    }
    
    const centerX = size / 2;
    const centerY = size / 2;
    const baseRadius = size * 0.05;

    const existingNodeMap = new Map(drawableNodesRef.current.map(n => [n.id, { highlighted: n.highlighted, highlightColor: n.highlightColor }]));

    drawableNodesRef.current = propNodes.map(node => {
        // Orbiting logic
        if (node.visual.floating) {
            const currentAngle = nodeAnglesRef.current[node.id] || node.angle || 0;
            nodeAnglesRef.current[node.id] = currentAngle + node.visual.rotation_speed;
        }

        const angle = nodeAnglesRef.current[node.id] || node.angle || 0;
        const { x, y } = calculateCanvasPosition(node, angle, size, centerX, centerY);
        const existingVisuals = existingNodeMap.get(node.id);

        return {
            ...node,
            canvas_x: x,
            canvas_y: y,
            canvas_radius: baseRadius,
            highlighted: existingVisuals?.highlighted || false,
            highlightColor: existingVisuals?.highlightColor || `hsl(var(--accent))`,
        }
    });

  }, [propNodes, calculateCanvasPosition]);

  const updateGhostNodes = useCallback((nodes: DrawableNode[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = canvas.width;
    const centerX = size / 2;
    const centerY = size / 2;
    const baseRadius = size * 0.05;

    const allGhosts: DrawableNode[] = [];
    nodes.forEach(node => {
        let tempNode = JSON.parse(JSON.stringify(node));
        let tempAngle = nodeAnglesRef.current[node.id] || node.angle || 0;

        for (let i = 0; i < MAX_FUTURE_STEPS; i++) {
            // Simulate metric mutation
            mutateNode(tempNode, 0.5, 0.7, 'agents', nodes);
            
            // Simulate visual mutation (orbit)
            if (tempNode.visual.floating) {
                tempAngle += tempNode.visual.rotation_speed;
            }

            const { x, y } = calculateCanvasPosition(tempNode, tempAngle, size, centerX, centerY);
            
            const ghostDrawable: DrawableNode = {
                ...JSON.parse(JSON.stringify(tempNode)),
                canvas_x: x, 
                canvas_y: y,
                canvas_radius: baseRadius,
                highlighted: false,
                highlightColor: '',
                visual: {
                    ...tempNode.visual,
                    opacity: 0.35 - (i * (0.35 / MAX_FUTURE_STEPS)),
                    scale: tempNode.visual.scale * (0.7 - (i * 0.05)),
                }
            };
            allGhosts.push(ghostDrawable);
        }
    });
    ghostNodesRef.current = allGhosts;
  }, [calculateCanvasPosition]);

  const animate = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) {
        animationFrameId.current = requestAnimationFrame(animate);
        return;
    };
    
    // Update node positions and angles based on simulation
    remapAndDrawNodes();

    const now = Date.now();
    if (now - lastGhostUpdateTime.current > GHOST_UPDATE_INTERVAL) {
        updateGhostNodes(drawableNodesRef.current);
        lastGhostUpdateTime.current = now;
    }
    
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    if (drawableNodesRef.current.length > 1) {
      ctx.save();
      ctx.strokeStyle = `hsla(var(--primary), 0.3)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      
      const nodeMap = new Map(drawableNodesRef.current.map(n => [n.id, n]));
      drawableNodesRef.current.forEach(node => {
        if (node.parent_id) {
          const parent = nodeMap.get(node.parent_id);
          if (parent) {
            ctx.beginPath();
            ctx.moveTo(parent.canvas_x, parent.canvas_y);
            const controlX = (parent.canvas_x + node.canvas_x) / 2 + (node.canvas_y - parent.canvas_y) * 0.2;
            const controlY = (parent.canvas_y + node.canvas_y) / 2 + (parent.canvas_x - node.canvas_x) * 0.2;
            ctx.quadraticCurveTo(controlX, controlY, node.canvas_x, node.canvas_y);
            ctx.stroke();
          }
        }
      });
      ctx.restore();
    }
    
    const currentPulseSpeed = PULSE_SPEED * (drawableNodesRef.current[0]?.metrics.projected_processing || 1);
    const currentPulseFadeSpeed = PULSE_FADE_SPEED * (drawableNodesRef.current[0]?.metrics.projected_processing || 1);

    const newPulses = pulses.map(p => ({
        ...p,
        radius: p.radius + currentPulseSpeed,
        opacity: p.opacity - currentPulseFadeSpeed,
      })).filter(p => p.opacity > 0);
    
    setPulses(newPulses);
    
    newPulses.forEach(pulse => drawPulse(ctx, pulse));
    ghostNodesRef.current.forEach(ghost => drawGhostNode(ctx, ghost));
    drawableNodesRef.current.forEach(node => drawNode(ctx, node));

    animationFrameId.current = requestAnimationFrame(animate);
  }, [pulses, remapAndDrawNodes, updateGhostNodes, drawNode, drawPulse, drawGhostNode]);

  useEffect(() => {
    // Initial setup
    const handleResize = () => {
        remapAndDrawNodes();
    }
    window.addEventListener('resize', handleResize);
    remapAndDrawNodes();
    
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [remapAndDrawNodes, animate]);


  useEffect(() => {
    if (!animationTrigger || drawableNodesRef.current.length === 0) return;

    const { hashArray } = animationTrigger;
    let i = 0;
    
    const processByte = () => {
      if (i >= hashArray.length) {
        setTimeout(() => {
            drawableNodesRef.current.forEach(n => n.highlighted = false);
        }, 500);
        return;
      }
      
      const byte = hashArray[i];
      const nodeIndex = byte % drawableNodesRef.current.length;
      
      const r = hashArray[i % hashArray.length];
      const g = hashArray[(i + 1) % hashArray.length];
      const bColor = hashArray[(i + 2) % hashArray.length];
      const pulseColor = `rgb(${r},${g},${bColor})`;
      
      drawableNodesRef.current.forEach((node, index) => {
          node.highlighted = index === nodeIndex;
          if (index === nodeIndex) {
              node.highlightColor = pulseColor;
          }
      });
      
      const targetNode = drawableNodesRef.current[nodeIndex];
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
  }, [animationTrigger]);

  return (
    <Card className="aspect-square w-full max-w-[800px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
      <CardContent className="p-2 h-full" ref={containerRef}>
        <canvas ref={canvasRef} className="w-full h-full rounded-md" />
      </CardContent>
    </Card>
  );
}
