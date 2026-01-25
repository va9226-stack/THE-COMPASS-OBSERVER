'use client';
import { useCallback, useState, useEffect } from "react";
import { applyEnhancement, type Enhancement } from "@/lib/geminiEnhancer";
import { sigilToWorldState, type WorldState } from "@/lib/sigil-engine";

export function useGeminiEnhancer(sigil: string | null) {
  const [world, setWorld] = useState<WorldState | null>(() => sigil ? sigilToWorldState(sigil) : null);

  useEffect(() => {
    setWorld(sigil ? sigilToWorldState(sigil) : null);
  }, [sigil]);

  const triggerEnhancement = useCallback(
    (enh: Enhancement) => {
      setWorld(currentWorld => {
        if (!currentWorld) return null;
        return applyEnhancement(currentWorld, enh);
      });
    },
    []
  );

  const refreshWorld = useCallback(() => {
    setWorld(sigil ? sigilToWorldState(sigil) : null);
  }, [sigil]);

  return { world, triggerEnhancement, refreshWorld };
}
