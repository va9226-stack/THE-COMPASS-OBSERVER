'use client';

import { motion } from "framer-motion";
import type { WorldState } from "@/lib/sigil-engine";
import { cn } from "@/lib/utils";

interface Props {
  world: WorldState | null;
  tick: number;
  className?: string;
}

export default function SigilWorldVisualization({ world, tick, className }: Props) {
  if (!world) {
    return (
        <div className={cn("relative flex items-center justify-center w-full bg-black/80 rounded-xl overflow-hidden", className)}>
            <div className="text-primary/50 font-mono">Awaiting Sigil...</div>
        </div>
    );
  }

  const { visuals, flux, conscience, futureStates = [] } = world;

  return (
    <div className={cn("relative w-full bg-black/80 rounded-xl overflow-hidden", className)}>
      {/* Nebulae */}
      <motion.div
        key="nebula-1"
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 25% 30%, hsla(var(--primary), 0.15) 0%, transparent 50%)',
        }}
        animate={{
          rotate: flux.temporalPhase * -20,
          opacity: 0.5 + (flux.fluxLevel - 1) / 4,
        }}
        transition={{ type: 'spring', stiffness: 100 }}
      />
      <motion.div
        key="nebula-2"
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 75% 70%, hsla(var(--accent), 0.15) 0%, transparent 50%)',
        }}
        animate={{
          rotate: flux.temporalPhase * 15,
          opacity: 0.5 + (conscience.integrityScore / 2),
        }}
        transition={{ type: 'spring', stiffness: 100 }}
      />

      {/* Core Disk */}
      <motion.div
        className="absolute left-1/2 top-1/2 w-40 h-40 rounded-full bg-gradient-to-br from-primary to-accent shadow-[0_0_30px] shadow-primary/50"
        style={{ transform: "translate(-50%, -50%)" }}
        animate={{
          rotate: flux.temporalPhase * 30,
          scale: 1 + visuals.gravityDefiance * 0.4
        }}
        transition={{ type: "spring", stiffness: 80 }}
      />

      {/* Saturn Rings & Structures */}
      {Array.from({ length: visuals.ringCount }).map((_, i) => {
        const radius = visuals.orbitalRadius + i * 35;
        const structuresOnRing = 2 + i * 3 + Math.floor(visuals.cityEmergenceRate * 15);

        return (
          <motion.div
            key={`ring-container-${i}-${tick}`}
            className="absolute left-1/2 top-1/2"
            style={{
              width: radius * 2,
              height: radius * 2,
              transform: "translate(-50%, -50%)"
            }}
            animate={{ rotate: flux.temporalPhase * (10 + i * 5) }}
            transition={{ type: "spring", stiffness: 50, damping: 20 }}
          >
            {/* The ring itself */}
            <div className="w-full h-full rounded-full border border-primary/30" />

            {/* Structures on the ring */}
            {Array.from({ length: structuresOnRing }).map((_, j) => {
              const angle = (j / structuresOnRing) * 2 * Math.PI;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              return (
                <motion.div
                  key={`structure-${i}-${j}-${tick}`}
                  className="absolute w-1.5 h-3 bg-primary/80 rounded-sm"
                  style={{
                    left: '50%',
                    top: '50%',
                    x: x,
                    y: y,
                    transform: 'translate(-50%, -50%)'
                  }}
                  animate={{
                    scale: 1 + Math.sin(flux.temporalPhase * 5 + j) * 0.3 * visuals.gravityDefiance
                  }}
                  transition={{ type: 'spring', stiffness: 200 }}
                />
              );
            })}
          </motion.div>
        );
      })}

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
