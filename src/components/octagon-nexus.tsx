'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';

type Octagon = {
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
}

const NUM_OCTAGONS = 8;
const PULSE_SPEED = 0.5;
const PULSE_FADE_SPEED = 0.01;

export default function OctagonNexus({ animationTrigger }: OctagonNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [octagons, setOctagons] = useState<Octagon[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const animationFrameId = useRef<number>();

  const drawOctagon = useCallback((ctx: CanvasRenderingContext2D, octagon: Octagon) => {
    const { x, y, radius, highlighted, highlightColor } = octagon;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
    ctx.closePath();

    if (highlighted) {
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = 3;
      ctx.fillStyle = `${highlightColor}33`; // Faint fill
      ctx.fill();
    } else {
      ctx.strokeStyle = 'hsl(var(--primary))';
      ctx.lineWidth = 1;
    }
    ctx.stroke();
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

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = Math.min(container.clientWidth, container.clientHeight, 600);
    canvas.width = size;
    canvas.height = size;

    const centerX = size / 2;
    const centerY = size / 2;
    const mainRadius = size * 0.35;
    const octagonRadius = size * 0.1;

    const newOctagons: Octagon[] = [];
    for (let i = 0; i < NUM_OCTAGONS; i++) {
      const angle = (Math.PI * 2 / NUM_OCTAGONS) * i;
      newOctagons.push({
        x: centerX + mainRadius * Math.cos(angle),
        y: centerY + mainRadius * Math.sin(angle),
        radius: octagonRadius,
        highlighted: false,
        highlightColor: `hsl(var(--accent))`,
      });
    }
    setOctagons(newOctagons);
  }, []);

  const animate = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    octagons.forEach(octagon => drawOctagon(ctx, octagon));

    setPulses(prevPulses => {
      const updatedPulses = prevPulses.map(p => ({
        ...p,
        radius: p.radius + PULSE_SPEED,
        opacity: p.opacity - PULSE_FADE_SPEED,
      })).filter(p => p.opacity > 0);
      updatedPulses.forEach(pulse => drawPulse(ctx, pulse));
      return updatedPulses;
    });

    animationFrameId.current = requestAnimationFrame(animate);
  }, [octagons, drawOctagon, drawPulse]);

  useEffect(() => {
    initCanvas();
    window.addEventListener('resize', initCanvas);
    
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', initCanvas);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [initCanvas, animate]);


  useEffect(() => {
    if (!animationTrigger || octagons.length === 0) return;

    const { hashArray } = animationTrigger;
    let i = 0;
    
    const processByte = () => {
      if (i >= hashArray.length) {
        // End of sequence, reset highlights
        setTimeout(() => {
           setOctagons(octs => octs.map(o => ({...o, highlighted: false})));
        }, 500);
        return;
      }
      
      const byte = hashArray[i];
      const octIndex = byte % NUM_OCTAGONS;
      
      const r = hashArray[i % hashArray.length];
      const g = hashArray[(i + 1) % hashArray.length];
      const bColor = hashArray[(i + 2) % hashArray.length];
      const pulseColor = `rgb(${r},${g},${bColor})`;
      
      setOctagons(currentOctagons => 
        currentOctagons.map((oct, index) => ({
          ...oct,
          highlighted: index === octIndex,
          highlightColor: pulseColor,
        }))
      );
      
      const targetOctagon = octagons[octIndex];
      if (targetOctagon) {
        setPulses(prev => [
            ...prev,
            {
                id: Date.now() + i,
                x: targetOctagon.x,
                y: targetOctagon.y,
                radius: targetOctagon.radius * 0.5,
                opacity: 1,
                color: pulseColor,
            }
        ]);
      }

      i++;
      setTimeout(processByte, 50); // Delay between bytes processing
    };

    processByte();
  }, [animationTrigger, octagons]);

  return (
    <Card className="aspect-square w-full max-w-[600px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
      <CardContent className="p-2 h-full" ref={containerRef}>
        <canvas ref={canvasRef} className="w-full h-full rounded-md" />
      </CardContent>
    </Card>
  );
}
