'use client';

import { motion } from "framer-motion";
import { useMemo } from 'react';
import { sigilToWorldState } from '@/lib/sigil-engine';
import { cn } from "@/lib/utils";

type WorldState = ReturnType<typeof sigilToWorldState> | null;

export default function SigilWorldVisualization({ world }: { world: WorldState }) {
  if (!world) {
    // Render a placeholder or default state when world is null
    return (
        <div className="relative flex items-center justify-center w-full h-full overflow-hidden">
            <div className="text-primary/50 font-mono">Awaiting Sigil...</div>
        </div>
    );
  }

  const { visuals, flux, conscience } = world;

  const isOverloaded = flux.fluxLevel > 2.9;

  const particles = useMemo(() => Array.from({ length: Math.floor(visuals.cityEmergenceRate * 40) }), [visuals.cityEmergenceRate]);

  return (
    <div className="relative w-full h-[500px] overflow-hidden bg-black/60 rounded-xl">
      
      {/* Central Disk */}
      <motion.div
        className={cn(
            "absolute left-1/2 top-1/2 w-40 h-40 rounded-full",
            isOverloaded ? "bg-gradient-to-br from-destructive to-primary" : "bg-gradient-to-br from-primary to-accent"
        )}
        style={{ transform: "translate(-50%, -50%)" }}
        animate={{
          rotate: flux.temporalPhase * 20,
          scale: isOverloaded 
            ? [1.5, 1.3, 1.6, 1.2, 1.5] 
            : 1 + visuals.gravityDefiance * 0.3
        }}
        transition={isOverloaded 
            ? { duration: 0.2, repeat: Infinity, ease: "linear" } 
            : { type: 'spring', stiffness: 50 }}
      />

      {/* Saturn Rings */}
      {Array.from({ length: visuals.ringCount }).map((_, i) => {
        const radius = visuals.orbitalRadius + i * 25;

        return (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full border border-primary/40"
            style={{
              width: radius * 2,
              height: radius * 2,
              transform: "translate(-50%, -50%)"
            }}
            animate={{
              rotate: flux.temporalPhase * (10 + i * 5)
            }}
            transition={{ type: 'spring', stiffness: 20 }}
          />
        );
      })}

      {/* City Emergence Particles */}
      {particles.map((_, i) => (
        <motion.div
          key={`city-${i}`}
          className="absolute w-2 h-2 bg-accent rounded-sm"
          initial={{
            x: "50%",
            y: "50%",
            opacity: 0
          }}
          animate={{
            x: `${50 + (Math.random() - 0.5) * 80}%`,
            y: `${50 + (Math.random() - 0.5) * 80}%`,
            opacity: 1
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            repeatType: "mirror"
          }}
        />
      ))}

      {/* Ethics / Flux HUD */}
      <div className="absolute bottom-2 left-2 text-xs text-primary-foreground/70 font-mono bg-black/30 p-2 rounded">
        <div>Flux: {flux.fluxLevel.toFixed(2)}</div>
        <div>Temporal: {flux.temporalPhase.toFixed(2)}</div>
        <div>Ethics: {conscience.ethicalAlignment.toFixed(2)}</div>
        <div>Guardian: {conscience.guardianBias}</div>
      </div>
    </div>
  );
}
