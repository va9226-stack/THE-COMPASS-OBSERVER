'use client';

import { useState, useCallback } from 'react';

export type ConscientiousnessState = {
    isBeaconActive: boolean;
    ethicalAlignment: 'neutral' | 'harmony' | 'dissonance';
    resistanceEngaged: boolean;
};

export type ConscientiousnessEventListener = (event: string) => void;

export function useConscientiousnessCore(listener: ConscientiousnessEventListener) {
    const [coreState, setCoreState] = useState<ConscientiousnessState>({
        isBeaconActive: false,
        ethicalAlignment: 'neutral',
        resistanceEngaged: false,
    });

    const broadcastEvent = useCallback((event: string) => {
        try {
            listener(event);
        } catch (e) {
            console.error("Conscientiousness Core listener failed:", e);
        }
    }, [listener]);

    const engageBeacon = useCallback(() => {
        setCoreState(s => ({ ...s, isBeaconActive: true }));
        broadcastEvent('💡 CONSCIENTIOUSNESS BEACON: Engaged. Radiating stabilizing field.');
        // This will be used to call stabilizeFlux in the main component.
    }, [broadcastEvent]);

    const reinforceValues = useCallback(() => {
        setCoreState(s => {
            const alignments: ConscientiousnessState['ethicalAlignment'][] = ['neutral', 'harmony', 'dissonance'];
            const nextIndex = (alignments.indexOf(s.ethicalAlignment) + 1) % alignments.length;
            const newAlignment = alignments[nextIndex];
            broadcastEvent(`🎨 VALUES REINFORCED: Nodes aligned to ${newAlignment.toUpperCase()}.`);
            return { ...s, ethicalAlignment: newAlignment };
        });
    }, [broadcastEvent]);

    const toggleEthicalDriftResistance = useCallback(() => {
        setCoreState(s => {
            const newState = !s.resistanceEngaged;
            if (newState) {
                broadcastEvent('🛡️ ETHICAL DRIFT RESISTANCE: Engaged. Flux effects dampened.');
            } else {
                broadcastEvent('🌊 ETHICAL DRIFT RESISTANCE: Disengaged. Flux effects restored.');
            }
            return { ...s, resistanceEngaged: newState };
        });
    }, [broadcastEvent]);

    const disengageBeacon = useCallback(() => {
         setCoreState(s => ({ ...s, isBeaconActive: false }));
    }, []);

    return {
        coreState,
        engageBeacon,
        reinforceValues,
        toggleEthicalDriftResistance,
        disengageBeacon,
    };
}
