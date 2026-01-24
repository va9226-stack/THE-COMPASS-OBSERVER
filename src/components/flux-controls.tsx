'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FluxStateMetrics {
    flux_level: number;
    temporal_phase: number;
    reality_coherence: number;
    processing_multiplier: number;
    dimensional_anchor: boolean;
}

interface FluxControlsProps {
  fluxState: FluxStateMetrics;
  actions: {
    temporalShift: (direction: 'forward' | 'backward') => void;
    realityFluxBurst: () => void;
    stabilizeFlux: () => void;
    fluxOverload: () => void;
    dimensionalAnchorToggle: () => void;
  };
}

export default function FluxControls({ fluxState, actions }: FluxControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Flux Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="font-mono text-sm space-y-2 bg-background/50 p-4 rounded-md border">
            <h4 className="font-bold mb-2 text-base text-primary/80">Flux Metrics</h4>
            <p>Flux Level: <span className="text-primary font-semibold">{fluxState.flux_level.toFixed(2)} GW</span></p>
            <p>Temporal Phase: <span className="text-primary font-semibold">{fluxState.temporal_phase.toFixed(3)}</span></p>
            <p>Reality Coherence: <span className="text-primary font-semibold">{(fluxState.reality_coherence * 100).toFixed(2)}%</span></p>
            <p>Processing Multiplier: <span className="text-primary font-semibold">{fluxState.processing_multiplier.toFixed(1)}x</span></p>
            <p>Dimensional Anchor: <span className="text-primary font-semibold">{fluxState.dimensional_anchor ? 'ENGAGED' : 'DISENGAGED'}</span></p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => actions.temporalShift('forward')}>Temporal Shift (+)</Button>
          <Button variant="outline" onClick={() => actions.temporalShift('backward')}>Temporal Shift (-)</Button>
          <Button variant="outline" onClick={actions.realityFluxBurst}>Reality Burst</Button>
          <Button variant="outline" onClick={actions.dimensionalAnchorToggle}>Toggle Anchor</Button>
          <Button variant="secondary" onClick={actions.stabilizeFlux} className="col-span-2">Stabilize Flux</Button>
          <Button variant="destructive" onClick={actions.fluxOverload} className="col-span-2">FLUX OVERLOAD</Button>
        </div>
      </CardContent>
    </Card>
  );
}
