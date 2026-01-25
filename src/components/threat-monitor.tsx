'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export type ThreatLevel = 'none' | 'low' | 'medium' | 'high' | 'imminent';

interface ThreatMonitorProps {
  threatLevel: ThreatLevel;
  lastScan: string;
}

const observationConfig: Record<ThreatLevel, {title: string, description: string, icon: JSX.Element, color: string}> = {
  none: {
    title: 'SYSTEM FIT: Compatible',
    description: 'All capabilities aligned. World state is stable.',
    icon: <ShieldCheck className="h-6 w-6 text-chart-2" />,
    color: 'text-chart-2',
  },
  low: {
    title: 'SYSTEM FIT: Stable',
    description: 'Minor fluctuations detected. System remains within operational parameters.',
    icon: <ShieldCheck className="h-6 w-6 text-primary" />,
    color: 'text-primary',
  },
  medium: {
    title: 'SYSTEM FIT: Unstable',
    description: 'World parameters drifting. Reality coherence is degrading.',
    icon: <ShieldAlert className="h-6 w-6 text-chart-3" />,
    color: 'text-chart-3',
  },
  high: {
    title: 'SYSTEM FIT: Incompatible',
    description: 'Hostile patterns emerging. Significant instability detected.',
    icon: <ShieldAlert className="h-6 w-6 text-destructive" />,
    color: 'text-destructive',
  },
  imminent: {
    title: 'SYSTEM FIT: CRITICAL',
    description: 'Warning! Imminent reality failure. Seal integrity compromised.',
    icon: <ShieldAlert className="h-6 w-6 text-destructive animate-pulse" />,
    color: 'text-destructive',
  }
};

export default function ThreatMonitor({ threatLevel, lastScan }: ThreatMonitorProps) {
  const config = observationConfig[threatLevel];

  return (
    <Card className="bg-card/50 border-destructive/20">
      <CardHeader>
        <CardTitle className="font-headline">Observer</CardTitle>
        <CardDescription>Compass of Immutability.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4 p-4 rounded-lg bg-background/50 border border-destructive/30">
          <div className="flex-shrink-0">
            {config.icon}
          </div>
          <div className="flex-grow">
            <h4 className={`font-bold text-lg ${config.color}`}>{config.title}</h4>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
        </div>
        <div className="text-center text-xs text-muted-foreground font-mono">
          LAST OBSERVATION: {lastScan}
        </div>
      </CardContent>
    </Card>
  );
}
