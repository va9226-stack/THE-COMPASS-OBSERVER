'use client';

import { motion } from "framer-motion";
import type { WorldState } from "@/lib/sigil-engine";
import { useMemo } from "react";

interface Props {
  world: WorldState | null;
  tick: number;
}

export default function SigilWorldVisualization({ world, tick }: Props) {
  if (!world) {
    return (
        <div className="relative flex items-center justify-center w-full h-[600px] bg-black/80 rounded-xl overflow-hidden">
            <div className="text-primary/50 font-mono">Awaiting Sigil...</div>
        </div>
    );
  }

  const { visuals, flux, conscience, futureStates = [] } = world;

  const center = { x: 300, y: 300 }; // Center for a 600x600 canvas

  const particles = useMemo(() => Array.from({ length: Math.floor(visuals.cityEmergenceRate * 50) }), [visuals.cityEmergenceRate]);

  return (
    <div className="relative w-full h-[600px] bg-black/80 rounded-xl overflow-hidden">
      {/* Core Disk */}
      <motion.div
        className="absolute left-1/2 top-1/2 w-40 h-40 rounded-full bg-gradient-to-br from-primary to-accent"
        style={{ transform: "translate(-50%, -50%)" }}
        animate={{
          rotate: flux.temporalPhase * 30,
          scale: 1 + visuals.gravityDefiance * 0.4
        }}
        transition={{ type: "spring", stiffness: 80 }}
      />

      {/* Saturn Rings */}
      {Array.from({ length: visuals.ringCount }).map((_, i) => {
        const radius = visuals.orbitalRadius + i * 25;
        return (
          <motion.div
            key={`ring-${i}-${tick}`}
            className="absolute left-1/2 top-1/2 rounded-full border border-primary/50"
            style={{
              width: radius * 2,
              height: radius * 2,
              transform: "translate(-50%, -50%)"
            }}
            animate={{ rotate: flux.temporalPhase * (15 + i * 10) }}
            transition={{ type: "linear", duration: 20 + i * 5, repeat: Infinity }}
          />
        );
      })}

      {/* Ghost / Future States */}
      {futureStates.map((ghost, idx) => (
        <motion.div
          key={`ghost-${idx}-${tick}`}
          className="absolute w-3 h-3 bg-accent rounded-full"
          style={{
            left: center.x + (Math.random() - 0.5) * 400,
            top: center.y + (Math.random() - 0.5) * 400
          }}
          animate={{
            opacity: [0, 0.4, 0],
            scale: [0.5, 1, 0.5]
          }}
          transition={{ repeat: Infinity, duration: 3 + Math.random() * 2 }}
        />
      ))}

      {/* City Particles */}
      {particles.map((_, i) => (
        <motion.div
          key={`particle-${i}-${tick}`}
          className="absolute w-2 h-2 bg-foreground rounded-sm"
          initial={{ x: center.x, y: center.y, opacity: 0 }}
          animate={{
            x: center.x + (Math.random() - 0.5) * 500,
            y: center.y + (Math.random() - 0.5) * 500,
            opacity: [0, 1, 0]
          }}
          transition={{ repeat: Infinity, duration: 4 + Math.random() * 3, ease: "linear" }}
        />
      ))}

      {/* HUD */}
      <div className="absolute bottom-4 left-4 text-xs text-primary-foreground/70 font-mono bg-black/50 p-2 rounded-md space-y-1">
        <div>Flux: {flux.fluxLevel.toFixed(2)}</div>
        <div>Temporal Phase: {flux.temporalPhase.toFixed(2)}</div>
        <div>Ethics: {conscience.ethicalAlignment.toFixed(2)}</div>
        <div>Guardian Bias: {conscience.guardianBias}</div>
        <div>Future States: {futureStates.length}</div>
      </div>
    </div>
  );
}
