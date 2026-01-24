'use client';

import { useState, useEffect, useCallback } from 'react';

// --- Constants ---
const RANDOM_EVENT_CHANCE = 0.005; // 0.5% chance per cycle
const RESISTANCE_DAMPENING_FACTOR = 0.3; // Reduces effect of flux events

export interface FluxState {
    flux_level: number;
    temporal_phase: number;
    reality_coherence: number;
    processing_multiplier: number;
    dimensional_anchor: boolean;
}

export type FluxEventListener = (event: string) => void;

export function useFluxCapacitor(listener: FluxEventListener, resistanceEngaged: boolean = false) {
    const [fluxState, setFluxState] = useState<FluxState>({
        flux_level: 1.21,
        temporal_phase: 0.0,
        reality_coherence: 0.88,
        processing_multiplier: 1.0,
        dimensional_anchor: true,
    });

    const broadcastFluxEvent = useCallback((event: string) => {
        try {
            listener(event);
        } catch (e) {
            console.error("Flux listener failed:", e);
        }
    }, [listener]);
    
    const randomFluxEvent = useCallback(() => {
        if (resistanceEngaged) {
            broadcastFluxEvent("🛡️ Stabilizing field resisted a random flux event.");
            return;
        }

        const events = [
            "⚡ Temporal flux detected in chat processing matrix",
            "🌀 Reality coherence fluctuation in message streams",
            "🕐 Chronoton particles detected in conversation flow",
            "💫 Dimensional resonance in chat interface detected",
            "⚛️ Quantum flux cascade in processing cores"
        ];
        
        const event = events[Math.floor(Math.random() * events.length)];
        broadcastFluxEvent(event);
    }, [broadcastFluxEvent, resistanceEngaged]);
    
    useEffect(() => {
        const temporalFluxLoop = setInterval(() => {
            setFluxState(prevState => {
                const multiplier = resistanceEngaged ? RESISTANCE_DAMPENING_FACTOR : 1;
                const newState = { ...prevState };
                // Oscillate temporal phase
                newState.temporal_phase = Math.sin(Date.now() / 1000 * 0.1 * multiplier) * 0.5;
                
                // Fluctuate reality coherence
                const coherenceFluctuation = Math.cos(Date.now() / 1000 * 0.05 * multiplier) * 0.1;
                newState.reality_coherence = 0.88 + coherenceFluctuation;
                
                return newState;
            });

            // Random flux events
            if (Math.random() < RANDOM_EVENT_CHANCE * (resistanceEngaged ? RESISTANCE_DAMPENING_FACTOR : 1)) {
                randomFluxEvent();
            }
        }, 100);

        return () => clearInterval(temporalFluxLoop);
    }, [randomFluxEvent, resistanceEngaged]);
    
    const attachGoldEdolin = useCallback(() => {
        const art = `
      \\   |   /
    -- (  O  ) --    SOLAR-RAY
      /   |   \\       EDOLIN
        \\ | /       (ATTACHED)
         \\|/
    `;
        broadcastFluxEvent(art);
        broadcastFluxEvent(">> [GUARDIAN] A Golden Edolin has anchored to the Flux Capacitor.");
    }, [broadcastFluxEvent]);

    const enableAiRegulation = useCallback(() => {
        broadcastFluxEvent(">> [AI] Neural Flux Regulator: ONLINE");
        setFluxState(s => ({ ...s, processing_multiplier: s.processing_multiplier * 1.5 }));
        broadcastFluxEvent(">> [AI] Predictive Temporal Modeling: ACTIVE");
    }, [broadcastFluxEvent]);

    const engageFluxCapacitor = useCallback(() => {
        attachGoldEdolin();
        enableAiRegulation();
        const newFluxLevel = 1.21 + Math.random() * 0.5;
        setFluxState(s => ({ ...s, flux_level: newFluxLevel }));
        const fluxMessage = `⚡ FLUX CAPACITOR ENGAGED: ${newFluxLevel.toFixed(2)} GIGAWATTS`;
        broadcastFluxEvent(fluxMessage);
        return fluxMessage;
    }, [attachGoldEdolin, enableAiRegulation, broadcastFluxEvent]);

    const temporalShift = useCallback((direction: "forward" | "backward" = "forward") => {
        let shift_msg = "";
        setFluxState(s => {
            const multiplier = resistanceEngaged ? RESISTANCE_DAMPENING_FACTOR : 1;
            let newPhase;

            if (direction === "forward") {
                newPhase = s.temporal_phase + (0.1 * multiplier);
                shift_msg = resistanceEngaged
                    ? "🕐 TEMPORAL SHIFT: Forward shift dampened by stabilizing field."
                    : "🕐 TEMPORAL SHIFT: Processing accelerated to future state";
            } else {
                newPhase = s.temporal_phase - (0.1 * multiplier);
                 shift_msg = resistanceEngaged
                    ? "🕐 TEMPORAL SHIFT: Backward shift dampened by stabilizing field."
                    : "🕐 TEMPORAL SHIFT: Processing reverted to past state";
            }
            broadcastFluxEvent(shift_msg);
            return {...s, temporal_phase: newPhase};
        });
        return shift_msg;
    }, [broadcastFluxEvent, resistanceEngaged]);

    const realityFluxBurst = useCallback(() => {
        if (resistanceEngaged) {
            broadcastFluxEvent("🛡️ Reality flux burst suppressed by stabilizing field.");
            return "Burst suppressed.";
        }
        const burst_intensity = Math.random() * (2.0 - 0.5) + 0.5;
        setFluxState(s => ({...s, processing_multiplier: burst_intensity}));
        const burst_msg = `🌀 REALITY FLUX BURST: Processing enhanced by ${burst_intensity.toFixed(1)}x`;
        broadcastFluxEvent(burst_msg);
        return burst_msg;
    }, [broadcastFluxEvent, resistanceEngaged]);

    const stabilizeFlux = useCallback(() => {
        setFluxState({
            flux_level: 1.21,
            temporal_phase: 0.0,
            reality_coherence: 0.88,
            processing_multiplier: 1.0,
            dimensional_anchor: true,
        });
        const stable_msg = "⚖️ FLUX STABILIZED: All temporal parameters normalized";
        broadcastFluxEvent(stable_msg);
        return stable_msg;
    }, [broadcastFluxEvent]);

    const fluxOverload = useCallback(() => {
        if (resistanceEngaged) {
            broadcastFluxEvent("🛡️ Flux overload prevented by stabilizing field.");
            return "Overload prevented.";
        }
        setFluxState(s => ({...s, flux_level: 2.42, processing_multiplier: 3.0}));
        const overload_msg = "🔥 FLUX OVERLOAD: MAXIMUM PROCESSING POWER ACHIEVED";
        broadcastFluxEvent(overload_msg);
        return overload_msg;
    }, [broadcastFluxEvent, resistanceEngaged]);

    const dimensionalAnchorToggle = useCallback(() => {
        let anchor_msg = "";
        setFluxState(s => {
            const newAnchor = !s.dimensional_anchor;
             if (newAnchor) {
                anchor_msg = "⚓ DIMENSIONAL ANCHOR: Reality locked to current timeline"; 
            } else {
                anchor_msg = "🌊 DIMENSIONAL DRIFT: Reality flowing freely across timelines";
            }
            broadcastFluxEvent(anchor_msg);
            return {...s, dimensional_anchor: newAnchor};
        });
        return anchor_msg;
    }, [broadcastFluxEvent]);


    return {
        fluxState,
        engageFluxCapacitor,
        temporalShift,
        realityFluxBurst,
        stabilizeFlux,
        fluxOverload,
        dimensionalAnchorToggle,
    };
}
