'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import OctagonNexus, { type AnimationTrigger } from '@/components/octagon-nexus';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { triggerAnomalyGeneration } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import { useFluxCapacitor } from '@/lib/flux-capacitor';
import FluxControls from './flux-controls';
import { useConscientiousnessCore } from '@/lib/conscientiousness-core';
import ConscientiousnessCoreControls from './conscientiousness-core-controls';


const defaultCode = `// Welcome to the Octagon Alchemist.
// Paste your code here to begin the ritual.
// The essence of your logic will be distilled into arcane insights.

function deepThought(question) {
  const answer = 42;
  return {
    question: question,
    answer: answer,
    timestamp: new Date().toISOString()
  };
}
`;

export default function OctagonAlchemist() {
  const [code, setCode] = useState<string>(defaultCode);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: crypto.randomUUID(),
      type: 'system',
      content: 'System ready. Awaiting input.',
    },
  ]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [animationTrigger, setAnimationTrigger] = useState<AnimationTrigger | null>(null);

  const addLog = (type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, { id: crypto.randomUUID(), type, content }]);
  };

  const {
    coreState,
    engageBeacon: engageCoreBeacon,
    reinforceValues,
    toggleEthicalDriftResistance,
    disengageBeacon,
  } = useConscientiousnessCore((event) => {
    addLog('system', event);
  });

  const {
    fluxState,
    engageFluxCapacitor,
    temporalShift,
    realityFluxBurst,
    stabilizeFlux,
    fluxOverload,
    dimensionalAnchorToggle,
  } = useFluxCapacitor((event) => {
    addLog('system', event);
  }, coreState.resistanceEngaged);

  const handleEngageBeacon = () => {
    engageCoreBeacon();
    stabilizeFlux();
    // The beacon is a one-shot stabilization effect.
    setTimeout(() => disengageBeacon(), 1000);
  };


  const handlePullGenius = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    addLog('system', 'Digesting code essence...');
    engageFluxCapacitor();

    try {
      const encoder = new TextEncoder();
      const codeBytes = encoder.encode(code);
      const hashBuffer = await crypto.subtle.digest('SHA-256', codeBytes);
      const hashArray = Array.from(new Uint8Array(hashBuffer));

      const letters = hashArray.map(b => String.fromCharCode(65 + (b % 26))).join('');
      addLog('letters', `Genius Letters: ${letters}`);

      // Trigger animation in the nexus
      setAnimationTrigger({ hashArray, key: Math.random() });

      // Check for anomalies
      for (const byte of hashArray) {
        if (byte > 200) { // Condition to trigger anomaly
          addLog('system', 'Anomaly detected! Querying the void...');
          const digest = Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('');
          const result = await triggerAnomalyGeneration(digest);
          if (result) {
            addLog('anomaly', `Alien Signal: ${result.anomalyMessage}`);
          }
        }
      }
    } catch (error) {
      console.error('Error during genius pull:', error);
      addLog('system', 'An error occurred during the ritual.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          Octagon Alchemist
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Transmute code into cosmic insights.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 flex flex-col gap-6">
          <Card className="flex-grow">
            <CardHeader>
              <CardTitle className="font-headline">Code Altar</CardTitle>
              <CardDescription>
                Place your code upon the altar to begin the transmutation.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code here..."
                className="h-64 font-mono text-sm bg-background/50 border-dashed"
              />
              <Button
                onClick={handlePullGenius}
                disabled={isProcessing}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg py-6"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Transmuting...
                  </>
                ) : (
                  'Pull Genius'
                )}
              </Button>
            </CardContent>
          </Card>
          <NexusLog logs={logs} />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-6">
            <OctagonNexus animationTrigger={animationTrigger} fluxState={fluxState} coreState={coreState} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FluxControls 
                fluxState={fluxState}
                actions={{
                  temporalShift,
                  realityFluxBurst,
                  stabilizeFlux,
                  fluxOverload,
                  dimensionalAnchorToggle,
                }}
              />
              <ConscientiousnessCoreControls
                coreState={coreState}
                actions={{
                  engageBeacon: handleEngageBeacon,
                  reinforceValues,
                  toggleEthicalDriftResistance,
                }}
              />
            </div>
        </div>
      </div>
    </div>
  );
}
