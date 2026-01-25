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

type Particle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

type Bridge = {
  id: number;
  from: DrawableNode;
  to: DrawableNode;
  opacity: number;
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
  const [particles, setParticles] = useState<Particle[]>([]);
  const bridgesRef = useRef<Bridge[]>([]);
  const mousePos = useRef({ x: -1, y: -1 });
  const animationFrameId = useRef<number>();
  const lastGhostUpdateTime = useRef<number>(0);

  // Refs to hold dynamic animation state without triggering re-renders
  const drawableNodesRef = useRef<DrawableNode[]>([]);
  const ghostNodesRef = useRef<DrawableNode[]>([]);
  
  const getNodeColor = useCallback((node: DrawableNode): string => {
    const flux = (node.metrics.flux_level || 1) - 1.0; // range ~0-2
    const phase = Math.abs(node.metrics.temporal_phase || 0); // range ~0-2
    const coherence = node.metrics.reality_coherence || 1; // range 0.7-1

    const gold = { h: 50, s: 95, l: 60 };
    const violet = { h: 280, s: 90, l: 65 };
    const plasmaBlue = { h: 220, s: 100, l: 70 };
    const teal = { h: 170, s: 85, l: 55 };

    // Blend colors based on metrics
    const fluxWeight = Math.min(1, flux / 1.5);
    const phaseWeight = Math.min(1, phase / 1.5);
    const coherenceWeight = (coherence - 0.7) / 0.3;

    let h = plasmaBlue.h * (1 - coherenceWeight) + teal.h * coherenceWeight;
    h = h * (1 - fluxWeight) + gold.h * fluxWeight;
    h = h * (1 - phaseWeight) + violet.h * phaseWeight;

    let s = plasmaBlue.s * (1 - fluxWeight) + gold.s * fluxWeight;
    s = s * (1 - coherenceWeight) + teal.s * coherenceWeight;
    
    let l = plasmaBlue.l * (1 - phaseWeight) + violet.l * phaseWeight;
    l = l * (1 - fluxWeight) + gold.l * fluxWeight;

    return `hsl(${h % 360}, ${Math.min(100, s)}%, ${Math.min(85, l)}%)`;
  }, []);

  const calculateCanvasPosition = useCallback((
    node: Omit<HypergraphNode, 'angle'> & { angle: number },
    size: number,
    centerX: number,
    centerY: number
  ): { x: number; y: number } => {
    // Ring 0 is the center
    if (node.ring === 0) {
        return { x: centerX, y: centerY };
    }
    const baseRadius = size * 0.20; // Start rings further out
    const ringRadius = baseRadius + ((node.ring -1) * (size * 0.15));
    
    return {
      x: centerX + ringRadius * Math.cos(node.angle),
      y: centerY + ringRadius * Math.sin(node.angle),
    };
  }, []);

  const drawGhostNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    ctx.save();
    ctx.globalAlpha = (node.visual.opacity || 0.35) * 0.5; // More transparent
    ctx.filter = 'blur(2px)'; // Ethereal blur
    ctx.beginPath();
    const radius = node.canvas_radius * (node.visual.scale || 1) * 0.7;
     for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(node.canvas_x + radius * Math.cos(angle), node.canvas_y + radius * Math.sin(angle));
    }
    ctx.closePath();
    ctx.strokeStyle = getNodeColor(node);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }, [getNodeColor]);

  const drawNode = useCallback((ctx: CanvasRenderingContext2D, node: DrawableNode) => {
    const { highlighted, highlightColor } = node;
    
    // Probabilistic fluctuation
    let jitterX = (Math.random() - 0.5) * (node.metrics.flux_level - 0.8);
    let jitterY = (Math.random() - 0.5) * (node.metrics.flux_level - 0.8);
    
    const { effective_flux } = calculateNodeOutput(node);

    let radius = (node.canvas_radius / (node.ring + 1.5)) * node.visual.scale;
    let color = getNodeColor(node);
    let lineWidth = 1.5;

    let glowAmount = effective_flux > 1.25 ? (effective_flux - 1.25) * 20 : 0;
    let glowColor = color;

    if (node.visual.glow) {
      glowAmount = Math.max(glowAmount, 15);
    }

    // Anchor node styling
    if (node.metrics.dimensional_anchor) {
        const anchorPulse = Math.sin(Date.now() * 0.0008) * 0.05 + 1.0; // Gentle pulse
        radius *= anchorPulse;
        glowAmount = Math.max(glowAmount, 25);
        glowColor = 'hsl(var(--primary))';
        color = 'hsl(var(--primary))';
        lineWidth = 2.5;

        // Anchors are stable reference points
        jitterX = 0;
        jitterY = 0;
    }
    
    if (highlighted) {
      radius *= 1.15;
      color = highlightColor;
      glowAmount = Math.max(glowAmount, 25);
      glowColor = highlightColor;
      lineWidth = 3;
    }
    
    const canvas_x = node.canvas_x + jitterX;
    const canvas_y = node.canvas_y + jitterY;

    // Observer proximity effect
    if (mousePos.current.x > 0) {
        const dx = canvas_x - mousePos.current.x;
        const dy = canvas_y - mousePos.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        let proximityFactor = 0.5;
        // Anchors are more sensitive to presence
        if (node.metrics.dimensional_anchor) {
            proximityFactor = 0.8;
        }

        const proximity = Math.max(0, 1 - dist / 200); // Affects nodes within 200px
        radius *= 1 + proximity * proximityFactor;
        glowAmount += proximity * (node.metrics.dimensional_anchor ? 50 : 30);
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
  }, [getNodeColor]);

  const drawPulse = useCallback((ctx: CanvasRenderingContext2D, pulse: Pulse) => {
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, pulse.radius, 0, 2 * Math.PI);
    ctx.strokeStyle = pulse.color;
    ctx.globalAlpha = pulse.opacity;
    ctx.shadowColor = pulse.color;
    ctx.shadowBlur = 15 * pulse.opacity;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1.0;
  }, []);

  const remapNodes = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || propNodes.length === 0) return;
    
    const size = canvas.width / (window.devicePixelRatio || 1);
    const centerX = size / 2;
    const centerY = size / 2;
    const baseRadius = size * 0.05;

    const existingNodeMap = new Map(drawableNodesRef.current.map(n => [n.id, { highlighted: n.highlighted, highlightColor: n.highlightColor }]));

    drawableNodesRef.current = propNodes.map(node => {
        const { x, y } = calculateCanvasPosition({ ...node, angle: node.angle || 0 }, size, centerX, centerY);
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
    
    const size = canvas.width / (window.devicePixelRatio || 1);
    const centerX = size / 2;
    const centerY = size / 2;
    const baseRadius = size * 0.05;

    const allGhosts: DrawableNode[] = [];
    nodes.forEach(node => {
        let tempNode = JSON.parse(JSON.stringify(node));
        let tempAngle = node.angle || 0;

        for (let i = 0; i < MAX_FUTURE_STEPS; i++) {
            mutateNode(tempNode, 0.5, 0.7, 'agents', nodes);
            
            tempAngle = tempNode.angle || tempAngle;
            
            const { x, y } = calculateCanvasPosition({ ...tempNode, angle: tempAngle }, size, centerX, centerY);
            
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
    
    const now = Date.now();
    if (now - lastGhostUpdateTime.current > GHOST_UPDATE_INTERVAL) {
        updateGhostNodes(drawableNodesRef.current);
        lastGhostUpdateTime.current = now;
    }
    
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, ctx.canvas.width / dpr, ctx.canvas.height / dpr);

    // Update and draw particles
    const newParticles = particles.map(p => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        life: p.life - 1,
    })).filter(p => p.life > 0);
    setParticles(newParticles);

    newParticles.forEach(p => {
        ctx.beginPath();
        ctx.globalAlpha = p.life / 60; // Fade out
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;
    
    // Create ephemeral bridges (entanglement)
    if (Math.random() < 0.05) { 
        const energeticNodes = drawableNodesRef.current.filter(n => n.metrics.flux_level > 1.5);
        if (energeticNodes.length >= 2) {
            const nodeA = energeticNodes[Math.floor(Math.random() * energeticNodes.length)];
            const nodeB = energeticNodes[Math.floor(Math.random() * energeticNodes.length)];
            if (nodeA.id !== nodeB.id && nodeA.parent_id !== nodeB.id && nodeB.parent_id !== nodeA.id) {
                bridgesRef.current.push({ id: Math.random(), from: nodeA, to: nodeB, opacity: 0.8 });
            }
        }
    }
    // Update and draw bridges
    bridgesRef.current = bridgesRef.current.map(b => ({ ...b, opacity: b.opacity - 0.015 })).filter(b => b.opacity > 0);

    ctx.save();
    ctx.setLineDash([2, 4]);
    bridgesRef.current.forEach(bridge => {
        const bridgeColor = getNodeColor(bridge.from);
        ctx.beginPath();
        ctx.moveTo(bridge.from.canvas_x, bridge.from.canvas_y);
        ctx.lineTo(bridge.to.canvas_x, bridge.to.canvas_y);
        ctx.strokeStyle = `hsla(${bridgeColor.match(/\d+/g)?.[0]}, 100%, 70%, ${bridge.opacity * 0.5})`;
        ctx.lineWidth = 1;
        ctx.shadowColor = bridgeColor;
        ctx.shadowBlur = 10;
        ctx.stroke();
    });
    ctx.shadowBlur = 0;
    ctx.restore();


    if (drawableNodesRef.current.length > 1) {
      ctx.save();
      
      const nodeMap = new Map(drawableNodesRef.current.map(n => [n.id, n]));
      drawableNodesRef.current.forEach(node => {
        if (node.parent_id) {
          const parent = nodeMap.get(node.parent_id);
          if (parent) {
            let proximity = 0;
            if (mousePos.current.x > 0) {
                const dx = parent.canvas_x - mousePos.current.x;
                const dy = parent.canvas_y - mousePos.current.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                proximity = Math.max(0, 1 - dist / 200);
            }
            const rippleSpeed = 0.001 + proximity * 0.004;
            const temporalWarp = Math.sin(parent.metrics.temporal_phase * 5 + now * rippleSpeed) * (parent.metrics.flux_level * 0.5);
            
            const controlX = (parent.canvas_x + node.canvas_x) / 2 + (node.canvas_y - parent.canvas_y) * temporalWarp;
            const controlY = (parent.canvas_y + node.canvas_y) / 2 + (parent.canvas_x - node.canvas_x) * temporalWarp;
            
            ctx.beginPath();
            ctx.moveTo(parent.canvas_x, parent.canvas_y);
            ctx.quadraticCurveTo(controlX, controlY, node.canvas_x, node.canvas_y);
            
            // Edges connected to anchors are more prominent
            if (parent.metrics.dimensional_anchor || node.metrics.dimensional_anchor) {
                ctx.strokeStyle = `hsl(var(--primary) / 0.5)`;
                ctx.setLineDash([4, 6]);
                ctx.lineWidth = 1.5;
            } else {
                ctx.strokeStyle = `hsla(${180 + parent.metrics.temporal_phase * 20}, 80%, 60%, 0.3)`;
                ctx.setLineDash([8, 12 - (parent.metrics.flux_level * 3)]);
                ctx.lineWidth = 1.0;
            }
            ctx.stroke();
          }
        }
      });
      ctx.restore();
    }
    
    const firstNode = drawableNodesRef.current.length > 0 ? drawableNodesRef.current[0] : null;
    const currentPulseSpeed = PULSE_SPEED * (firstNode?.metrics.projected_processing || 1);
    const currentPulseFadeSpeed = PULSE_FADE_SPEED * (firstNode?.metrics.projected_processing || 1);

    const newPulses = pulses.map(p => ({
        ...p,
        radius: p.radius + currentPulseSpeed,
        opacity: p.opacity - currentPulseFadeSpeed,
      })).filter(p => p.opacity > 0);
    
    setPulses(newPulses);
    
    newPulses.forEach(pulse => drawPulse(ctx, pulse));
    ghostNodesRef.current.forEach(ghost => drawGhostNode(ctx, ghost));
    drawableNodesRef.current.forEach(node => drawNode(ctx, a));

    animationFrameId.current = requestAnimationFrame(animate);
  }, [particles, pulses, updateGhostNodes, drawNode, drawPulse, drawGhostNode, getNodeColor]);


  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    let resizeObserver: ResizeObserver;

    const handleResize = () => {
        if (!container) return;
        const dpr = window.devicePixelRatio || 1;
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        const ctx = canvas.getContext('2d');
        ctx?.scale(dpr, dpr);
        
        remapNodes();
    };

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handleMouseMove = (e: MouseEvent) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mousePos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      
      const newParticles: Particle[] = [];
      for (let i = 0; i < 5; i++) {
          newParticles.push({
              id: Math.random(),
              x: mousePos.current.x,
              y: mousePos.current.y,
              vx: (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 2,
              life: 60,
              color: `hsla(${180 + Math.random() * 80}, 100%, 75%, ${Math.random() * 0.5 + 0.5})`
          });
      }
      setParticles(prev => [...prev.slice(-300), ...newParticles]);
    };
    
    const handleMouseLeave = () => {
        mousePos.current = { x: -1, y: -1 };
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    handleResize();

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (resizeObserver && container) {
        resizeObserver.unobserve(container);
      }
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [remapNodes, animate]);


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
  
  useEffect(() => {
    remapNodes();
  }, [propNodes, remapNodes]);

  return (
    <Card className="aspect-square w-full max-w-[800px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
      <CardContent className="p-2 h-full" ref={containerRef}>
        <canvas ref={canvasRef} className="w-full h-full rounded-md" />
      </CardContent>
    </Card>
  );
}
