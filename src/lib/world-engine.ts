'use client';
import type { WorldState } from '@/lib/sigil-engine';
import type { FluxEvent, ConscienceEvent } from '@/lib/math-core';

// This function will be called in a requestAnimationFrame loop
export function evolveWorldState(world: WorldState | null, resistanceEngaged: boolean): WorldState | null {
    if (!world) return null;

    const newWorld = JSON.parse(JSON.stringify(world));

    // If the dimensional anchor is engaged, the world state rapidly stabilizes.
    if (newWorld.flux.dimensionalAnchor) {
        newWorld.flux.fluxLevel += (1.0 - newWorld.flux.fluxLevel) * 0.05; // Decay towards 1.0
        newWorld.flux.temporalPhase *= 0.95; // Decay towards 0
        newWorld.conscience.ethicalAlignment += (0.5 - newWorld.conscience.ethicalAlignment) * 0.05; // Decay towards 0.5
        newWorld.visuals.gravityDefiance *= 0.95; // Decay towards 0
        
        // When close to stable, snap to it.
        if (Math.abs(newWorld.flux.fluxLevel - 1.0) < 0.01) newWorld.flux.fluxLevel = 1.0;
        if (Math.abs(newWorld.flux.temporalPhase) < 0.01) newWorld.flux.temporalPhase = 0;
        if (Math.abs(newWorld.visuals.gravityDefiance) < 0.01) newWorld.visuals.gravityDefiance = 0;
        
        return newWorld;
    }
    
    const fluxFactor = resistanceEngaged ? 0.25 : 1;

    // Flux Engine simulation tick
    newWorld.flux.fluxLevel += (Math.random() - 0.5) * 0.01 * fluxFactor;
    newWorld.flux.temporalPhase += (Math.random() - 0.48) * 0.01 * fluxFactor; // slight forward drift
    
    // Conscience Engine simulation tick
    // Tends to drift back to 0.5 (neutral)
    newWorld.conscience.ethicalAlignment += (0.5 - newWorld.conscience.ethicalAlignment) * 0.001;
    newWorld.conscience.ethicalAlignment += (Math.random() - 0.5) * 0.005 * fluxFactor;

    // Clamp values to keep them in range
    newWorld.flux.fluxLevel = Math.max(1.0, Math.min(newWorld.flux.fluxLevel, 3.0));
    newWorld.flux.temporalPhase = newWorld.flux.temporalPhase % (Math.PI * 2);
    newWorld.conscience.ethicalAlignment = Math.max(0, Math.min(newWorld.conscience.ethicalAlignment, 1));
    newWorld.visuals.gravityDefiance += (Math.random() - 0.5) * 0.01;
    newWorld.visuals.gravityDefiance = Math.max(0, Math.min(newWorld.visuals.gravityDefiance, 1));


    return newWorld;
}

export function applyFluxEventToWorld(world: WorldState | null, event: Omit<FluxEvent, 'type'> & { type: string }): WorldState | null {
    if (!world) return world;
    const newWorld = JSON.parse(JSON.stringify(world));
    const flux = newWorld.flux;
    
    switch (event.type) {
        case 'temporal_shift':
            flux.temporalPhase += event.direction === 'forward' ? 0.3 : -0.3;
            break;
        case 'reality_flux_burst':
            flux.processingMultiplier *= (event as any).intensity || 1.2;
            flux.fluxLevel *= (event as any).intensity || 1.1;
            break;
        case 'flux_overload':
            flux.fluxLevel = 3.0;
            flux.processingMultiplier = 3.0;
            break;
        case 'dimensional_anchor_toggle':
            flux.dimensionalAnchor = !flux.dimensionalAnchor;
            break;
    }
    return newWorld;
}

export function applyConscienceEventToWorld(world: WorldState | null, event: Omit<ConscienceEvent, 'type'> & { type: string }): WorldState | null {
    if (!world) return world;
    const newWorld = JSON.parse(JSON.stringify(world));
    const conscience = newWorld.conscience;

    switch (event.type) {
        case 'engage_beacon':
            newWorld.flux.fluxLevel = 1.21;
            newWorld.flux.temporalPhase = 0;
            conscience.ethicalAlignment = 0.8; // High but not max
            break;
        case 'reinforce_values':
             conscience.ethicalAlignment = Math.min(1.0, conscience.ethicalAlignment + 0.2);
            break;
        case 'ethical_drift_resistance':
            // This is handled by a state variable in the main component now
            break;
    }

    return newWorld;
}
