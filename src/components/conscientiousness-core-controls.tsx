'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Rss, Palette } from 'lucide-react';

interface ConscientiousnessStateMetrics {
    isBeaconActive: boolean;
    ethicalAlignment: string;
    resistanceEngaged: boolean;
}

interface ConscientiousnessCoreControlsProps {
  coreState: ConscientiousnessStateMetrics;
  actions: {
    engageBeacon: () => void;
    reinforceValues: () => void;
    toggleEthicalDriftResistance: () => void;
  };
  disabled?: boolean;
}

export default function ConscientiousnessCoreControls({ coreState, actions, disabled }: ConscientiousnessCoreControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Conscientiousness Core</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="font-mono text-sm space-y-2 bg-background/50 p-4 rounded-md border">
            <h4 className="font-bold mb-2 text-base text-accent/80">Core Metrics</h4>
            <p>Beacon: <span className="text-accent font-semibold">{coreState.isBeaconActive ? 'ACTIVE' : 'INACTIVE'}</span></p>
            <p>Alignment: <span className="text-accent font-semibold">{coreState.ethicalAlignment.toUpperCase()}</span></p>
            <p>Resistance: <span className="text-accent font-semibold">{coreState.resistanceEngaged ? 'ENGAGED' : 'DISENGAGED'}</span></p>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <Button variant="outline" onClick={actions.engageBeacon} className="border-accent/50 text-accent hover:bg-accent/10" disabled={disabled}>
            <Rss className="mr-2"/> Engage Beacon
          </Button>
          <Button variant="outline" onClick={actions.reinforceValues} className="border-accent/50 text-accent hover:bg-accent/10" disabled={disabled}>
            <Palette className="mr-2"/> Reinforce Values
          </Button>
          <Button variant="outline" onClick={actions.toggleEthicalDriftResistance} className="border-accent/50 text-accent hover:bg-accent/10" disabled={disabled}>
            <Shield className="mr-2"/> Toggle Resistance
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
