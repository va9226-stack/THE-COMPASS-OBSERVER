'use client';
import { useMemo } from "react";
import { sigilToWorldState, type WorldState } from "@/lib/sigil-engine";


export function useSigilWorld(sigil: string | null): WorldState | null {
  return useMemo(() => {
    if (!sigil) return null;
    return sigilToWorldState(sigil);
  }, [sigil]);
}
