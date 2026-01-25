'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export type ThreatLevel = 'none' | 'low' | 'medium' | 'high' | 'imminent';

interface ThreatMonitorProps {
  threatLevel: ThreatLevel;
  lastScan: string;
}

const threatConfig: Record<ThreatLevel, {title: string, description: string, icon: JSX.Element, color: string}> = {
  none: {
    title: 'Aether Clear',
    description: 'No coherent hostile signatures detected.',
    icon: <ShieldCheck className="h-6 w-6 text-chart-2" />,
    color: 'text-chart-2',
  },
  low: {
    title: 'Subspace Murmurs',
    description: 'Faint non-humanoid signatures detected.',
    icon: <ShieldAlert className="h-6 w-6 text-primary" />,
    color: 'text-primary',
  },
  medium: {
    title: 'Pattern Detected',
    description: 'Coherent energy signature matching known hostile patterns.',
    icon: <ShieldAlert className="h-6 w-6 text-chart-3" />,
    color: 'text-chart-3',
  },
  high: {
    title: 'Vector Confirmed',
    description: 'Hostile entity vector locked. Arrival imminent.',
    icon: <ShieldAlert className="h-6 w-6 text-destructive" />,
    color: 'text-destructive',
  },
  imminent: {
    title: 'CODE RED: INCURSION',
    description: 'Warning! Hostile signature pattern "Redcoat" detected. Arrival is immediate.',
    icon: <ShieldAlert className="h-6 w-6 text-destructive animate-pulse" />,
    color: 'text-destructive',
  }
};

export default function ThreatMonitor({ threatLevel, lastScan }: ThreatMonitorProps) {
  const config = threatConfig[threatLevel];

  return (
    <Card className="bg-card/50 border-destructive/20">
      <CardHeader>
        <CardTitle className="font-headline">Threat Monitor</CardTitle>
        <CardDescription>Real-time cosmic threat analysis.</CardDescription>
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
          LAST SCAN: {lastScan}
        </div>
      </CardContent>
    </Card>
  );
}
