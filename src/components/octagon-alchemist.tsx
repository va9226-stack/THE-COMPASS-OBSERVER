'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { triggerAnomalyGeneration, triggerExplanation } from '@/app/actions';
import { Loader2, Sparkles } from 'lucide-react';
import { base32Encode } from '@/lib/sigil-engine';
import SigilWorldVisualization from './sigil-world-visualization';
import type { WorldState } from '@/lib/sigil-engine';
import { sigilToWorldState } from '@/lib/sigil-engine';
import { evolveWorldState, applyFluxEventToWorld, applyConscienceEventToWorld } from '@/lib/world-engine';
import FluxControls from './flux-controls';
import ConscientiousnessCoreControls from './conscientiousness-core-controls';

const defaultCode = `// Welcome to the Octagon Alchemist.
// Paste your code here to begin the ritual.
// The essence of your logic will be distilled into an evolving world.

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
    { id: crypto.randomUUID(), type: 'system', content: 'System ready. Awaiting input.' },
  ]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [geniusOutput, setGeniusOutput] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  const [world, setWorld] = useState<WorldState | null>(null);
  
  const [isBeaconActive, setIsBeaconActive] = useState(false);
  const [resistanceEngaged, setResistanceEngaged] = useState(false);
  
  const addLog = useCallback((type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, { id: crypto.randomUUID(), type, content }]);
  }, []);
  
  useEffect(() => {
    let animationFrameId: number;
    const loop = () => {
      setWorld(currentWorld => evolveWorldState(currentWorld, resistanceEngaged));
      animationFrameId = requestAnimationFrame(loop);
    };

    if (world) {
      animationFrameId = requestAnimationFrame(loop);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [world !== null, resistanceEngaged]);

  const handlePullGenius = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setGeniusOutput(null);
    setExplanation(null);
    setWorld(null); 
    addLog('system', 'Digesting code essence...');

    try {
      const encoder = new TextEncoder();
      const codeBytes = encoder.encode(code);
      const hashBuffer = await crypto.subtle.digest('SHA-256', codeBytes);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      
      const sigil = base32Encode(new Uint8Array(hashBuffer));
      
      setGeniusOutput(sigil);
      addLog('letters', `Genius Sigil: ${sigil}`);
      setWorld(sigilToWorldState(sigil));
      addLog('system', `World state initialized from sigil.`);


      // Check for anomalies
      for (const byte of hashArray) {
        if (byte > 200) { 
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

  const handleExplainOutcome = async () => {
    if (!geniusOutput || isExplaining) return;
    setIsExplaining(true);
    setExplanation(null);
    addLog('system', 'Consulting the Nexus Oracle for an interpretation...');

    try {
      const anomalyMessages = logs
        .filter(log => log.type === 'anomaly')
        .map(log => log.content.replace('Alien Signal: ', ''));
      
      const result = await triggerExplanation(geniusOutput, anomalyMessages);

      if (result) {
        setExplanation(result.explanation);
        addLog('system', 'The Oracle has spoken.');
      }
    } catch (error) {
      console.error('Error getting explanation:', error);
      addLog('system', "The Oracle's voice was lost to static.");
      setExplanation("The Oracle's voice was lost to static. The connection is unstable.");
    } finally {
      setIsExplaining(false);
    }
  };

  const fluxActions = useMemo(() => ({
    temporalShift: (direction: 'forward' | 'backward') => {
      addLog('system', `FLUX: Temporal shift ${direction}.`);
      setWorld(w => applyFluxEventToWorld(w, { type: 'temporal_shift', direction }));
    },
    realityFluxBurst: () => {
      addLog('system', `FLUX: Reality flux burst initiated.`);
      setWorld(w => applyFluxEventToWorld(w, { type: 'reality_flux_burst', intensity: 1.2 }));
    },
    fluxOverload: () => {
      addLog('system', `FLUX: OVERLOAD!`);
      setWorld(w => applyFluxEventToWorld(w, { type: 'flux_overload' }));
    },
    dimensionalAnchorToggle: () => {
      addLog('system', `FLUX: Dimensional anchor toggled.`);
      setWorld(w => applyFluxEventToWorld(w, { type: 'dimensional_anchor_toggle' }));
    }
  }), [addLog]);

  const conscienceActions = useMemo(() => ({
    engageBeacon: () => {
      addLog('system', 'CONSCIENCE: Beacon engaged.');
      setIsBeaconActive(true);
      setWorld(w => applyConscienceEventToWorld(w, { type: 'engage_beacon' }));
    },
    reinforceValues: () => {
      addLog('system', 'CONSCIENCE: Values reinforced.');
      setWorld(w => applyConscienceEventToWorld(w, { type: 'reinforce_values' }));
    },
    toggleEthicalDriftResistance: () => {
      addLog('system', `CONSCIENCE: Resistance toggled.`);
      setResistanceEngaged(r => !r);
    }
  }), [addLog]);

  const conscienceState = useMemo(() => {
    let alignmentString = "NEUTRAL";
    if (world) {
        if (world.conscience.ethicalAlignment > 0.7) alignmentString = "GOOD";
        if (world.conscience.ethicalAlignment > 0.9) alignmentString = "HARMONY";
        if (world.conscience.ethicalAlignment < 0.3) alignmentString = "ERRATIC";
    }
    return {
        isBeaconActive,
        ethicalAlignment: alignmentString,
        resistanceEngaged,
    }
  }, [world, isBeaconActive, resistanceEngaged]);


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
               {geniusOutput && !isProcessing && (
                <Card className="mt-4 bg-background/30 border-primary/30">
                  <CardHeader>
                    <CardTitle className="font-headline text-primary">Transmuted Essence</CardTitle>
                    <CardDescription>The distilled sigil from the code's soul.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="font-mono text-center text-xl lg:text-2xl tracking-widest break-all p-4 bg-background/50 rounded-lg border border-primary/20 shadow-inner">
                      {geniusOutput}
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleExplainOutcome}
                      disabled={isExplaining}
                      className="w-full mt-4 border-accent/50 text-accent hover:bg-accent/10"
                    >
                      {isExplaining ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Consulting...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Consult the Oracle
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
              {explanation && (
                <Card className="mt-4 bg-background/30 border-accent/30">
                  <CardHeader>
                    <CardTitle className="font-headline text-accent">Oracle's Interpretation</CardTitle>
                    <CardDescription>A message from the void, interpreting the outcome.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-base text-foreground/90 p-4 bg-background/50 rounded-lg border border-accent/20 shadow-inner prose prose-invert prose-p:my-2">
                      <p>{explanation}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
          <NexusLog logs={logs} />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="aspect-square w-full max-w-[800px] mx-auto bg-card/50 border-primary/20 shadow-lg shadow-primary/10">
              <CardContent className="p-0 h-full flex items-center justify-center">
                <SigilWorldVisualization world={world} />
              </CardContent>
            </Card>
            {world && (
              <>
                <FluxControls fluxState={world.flux} actions={fluxActions} disabled={isProcessing} />
                <ConscientiousnessCoreControls coreState={conscienceState} actions={conscienceActions} disabled={isProcessing}/>
              </>
            )}
        </div>
      </div>
    </div>
  );
}
