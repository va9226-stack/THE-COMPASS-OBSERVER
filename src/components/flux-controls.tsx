'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FluxStateMetrics {
    fluxLevel: number;
    temporalPhase: number;
    realityCoherence: number;
    processingMultiplier: number;
    dimensionalAnchor: boolean;
}

interface FluxControlsProps {
  fluxState: FluxStateMetrics;
  actions: {
    temporalShift: (direction: 'forward' | 'backward') => void;
    realityFluxBurst: () => void;
    fluxOverload: () => void;
    dimensionalAnchorToggle: () => void;
  };
  disabled?: boolean;
}

export default function FluxControls({ fluxState, actions, disabled }: FluxControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Flux Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="font-mono text-sm space-y-2 bg-background/50 p-4 rounded-md border">
            <h4 className="font-bold mb-2 text-base text-primary/80">Flux Metrics</h4>
            <p>Flux Level: <span className="text-primary font-semibold">{fluxState.fluxLevel.toFixed(2)} GW</span></p>
            <p>Temporal Phase: <span className="text-primary font-semibold">{fluxState.temporalPhase.toFixed(3)}</span></p>
            <p>Reality Coherence: <span className="text-primary font-semibold">{(fluxState.realityCoherence * 100).toFixed(2)}%</span></p>
            <p>Processing Multiplier: <span className="text-primary font-semibold">{fluxState.processingMultiplier.toFixed(1)}x</span></p>
            <p>Dimensional Anchor: <span className="text-primary font-semibold">{fluxState.dimensionalAnchor ? 'ENGAGED' : 'DISENGAGED'}</span></p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => actions.temporalShift('forward')} disabled={disabled}>Temporal Shift (+)</Button>
          <Button variant="outline" onClick={() => actions.temporalShift('backward')} disabled={disabled}>Temporal Shift (-)</Button>
          <Button variant="outline" onClick={actions.realityFluxBurst} disabled={disabled}>Reality Burst</Button>
          <Button variant="outline" onClick={actions.dimensionalAnchorToggle} disabled={disabled}>Toggle Anchor</Button>
          <Button variant="destructive" onClick={actions.fluxOverload} className="col-span-2" disabled={disabled}>FLUX OVERLOAD</Button>
        </div>
      </CardContent>
    </Card>
  );
}
