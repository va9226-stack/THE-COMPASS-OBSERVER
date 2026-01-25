'use client';
import { useMemo } from "react";
import { sigilToWorldState } from "@/lib/sigil-engine";

export function useSigilWorld(sigil: string | null) {
  return useMemo(() => {
    if (!sigil) return null;
    return sigilToWorldState(sigil);
  }, [sigil]);
}
