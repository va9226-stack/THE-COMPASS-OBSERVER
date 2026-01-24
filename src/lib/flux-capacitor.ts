'use client';

import { useCallback, useState } from 'react';
import type { FluxEvent } from './math-core';

export type FluxEventListener = (event: string) => void;

// This hook is now a stateless event dispatcher.
// It broadcasts log messages and returns event objects for the main component to process.
export function useFluxCapacitor(listener: FluxEventListener, resistanceEngaged: boolean = false) {
    
    const broadcastFluxEvent = useCallback((event: string) => {
        try {
            listener(event);
        } catch (e) {
            console.error("Flux listener failed:", e);
        }
    }, [listener]);
    
    const engageFluxCapacitor = useCallback((): FluxEvent => {
        broadcastFluxEvent(">> [GUARDIAN] A Golden Edolin has anchored to the Flux Capacitor.");
        broadcastFluxEvent(">> [AI] Neural Flux Regulator: ONLINE");
        broadcastFluxEvent(">> [AI] Predictive Temporal Modeling: ACTIVE");
        broadcastFluxEvent("⚡ FLUX CAPACITOR ENGAGED: Recalibrating node flux levels.");
        return { type: 'engage_flux' };
    }, [broadcastFluxEvent]);

    const temporalShift = useCallback((direction: "forward" | "backward" = "forward"): FluxEvent => {
        let shift_msg = "";
        if (resistanceEngaged) {
            shift_msg = `🕐 TEMPORAL SHIFT: ${direction} shift dampened by stabilizing field.`;
        } else {
            shift_msg = `🕐 TEMPORAL SHIFT: Processing ${direction === 'forward' ? 'accelerated' : 'reverted'} to ${direction} state.`;
        }
        broadcastFluxEvent(shift_msg);
        return { type: 'temporal_shift', direction };
    }, [broadcastFluxEvent, resistanceEngaged]);

    const realityFluxBurst = useCallback((): FluxEvent => {
        if (resistanceEngaged) {
            broadcastFluxEvent("🛡️ Reality flux burst suppressed by stabilizing field.");
            return { type: 'reality_flux_burst', intensity: 1.0 }; // No-op burst
        }
        const burst_intensity = Math.random() * (1.5 - 0.8) + 0.8;
        const burst_msg = `🌀 REALITY FLUX BURST: Processing enhanced by ${burst_intensity.toFixed(1)}x`;
        broadcastFluxEvent(burst_msg);
        return { type: 'reality_flux_burst', intensity: burst_intensity };
    }, [broadcastFluxEvent, resistanceEngaged]);

    const stabilizeFlux = useCallback((): ConscienceEvent => {
        const stable_msg = "⚖️ FLUX STABILIZED: All temporal parameters normalized via Conscientiousness Core.";
        broadcastFluxEvent(stable_msg);
        // This is now conceptually a Conscience event.
        return { type: 'engage_beacon' };
    }, [broadcastFluxEvent]);

    const fluxOverload = useCallback((): FluxEvent => {
        if (resistanceEngaged) {
            broadcastFluxEvent("🛡️ Flux overload prevented by stabilizing field.");
            return { type: 'engage_flux' }; // Return a mild event instead
        }
        const overload_msg = "🔥 FLUX OVERLOAD: MAXIMUM PROCESSING POWER ACHIEVED";
        broadcastFluxEvent(overload_msg);
        return { type: 'flux_overload' };
    }, [broadcastFluxEvent, resistanceEngaged]);

    const dimensionalAnchorToggle = useCallback((): FluxEvent => {
        // The message will depend on the new state, which we don't know here.
        // The parent component will know. We just dispatch the event.
        broadcastFluxEvent("⚓ DIMENSIONAL ANCHOR: State toggled.");
        return { type: 'dimensional_anchor_toggle' };
    }, [broadcastFluxEvent]);

    return {
        engageFluxCapacitor,
        temporalShift,
        realityFluxBurst,
        stabilizeFlux,
        fluxOverload,
        dimensionalAnchorToggle,
    };
}
