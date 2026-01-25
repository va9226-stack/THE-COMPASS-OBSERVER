'use client';

import { useState, useCallback } from 'react';
import type { ConscienceEvent } from './math-core';

export type ConscientiousnessEventListener = (event: string) => void;

export type ConscientiousnessState = {
    resistanceEngaged: boolean;
};

// This hook is now a stateless event dispatcher.
// It manages the resistance toggle and returns event objects.
export function useConscientiousnessCore(listener: ConscientiousnessEventListener) {
    const [resistanceEngaged, setResistanceEngaged] = useState(false);

    const broadcastEvent = useCallback((event: string) => {
        try {
            listener(event);
        } catch (e) {
            console.error("Conscientiousness Core listener failed:", e);
        }
    }, [listener]);

    const engageBeacon = useCallback((): ConscienceEvent => {
        broadcastEvent('💡 CONSCIENTIOUSNESS BEACON: Engaged. Radiating stabilizing field across all nodes.');
        return { type: 'engage_beacon' };
    }, [broadcastEvent]);

    const reinforceValues = useCallback((): ConscienceEvent => {
        broadcastEvent(`🎨 VALUES REINFORCED: Node alignments harmonized toward 'good'.`);
        return { type: 'reinforce_values' };
    }, [broadcastEvent]);

    const toggleEthicalDriftResistance = useCallback((): ConscienceEvent => {
        const newState = !resistanceEngaged;
        if (newState) {
            broadcastEvent('🛡️ ETHICAL DRIFT RESISTANCE: Engaged. Flux effects dampened.');
        } else {
            broadcastEvent('🌊 ETHICAL DRIFT RESISTANCE: Disengaged. Flux effects restored.');
        }
        setResistanceEngaged(newState);
        // This action directly applies the dampening effect when toggled on.
        return { type: 'ethical_drift_resistance', engaged: newState };
    }, [broadcastEvent, resistanceEngaged]);


    return {
        resistanceEngaged,
        engageBeacon,
        reinforceValues,
        toggleEthicalDriftResistance,
    };
}
