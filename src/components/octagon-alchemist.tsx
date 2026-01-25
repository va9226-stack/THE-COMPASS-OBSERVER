'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { triggerAnomalyGeneration, triggerExplanation } from '@/app/actions';
import { Loader2, Sparkles } from 'lucide-react';
import { base32Encode, sigilToWorldState, type WorldState } from '@/lib/sigil-engine';
import SigilWorldVisualization from './sigil-world-visualization';
import { evolveWorldState, applyFluxEventToWorld, applyConscienceEventToWorld } from '@/lib/world-engine';
import type { FluxEvent, ConscienceEvent } from '@/lib/math-core';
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
    timestamp: "2024-01-01T00:00:00.000Z"
  };
}
`;

export default function OctagonAlchemist() {
  const [code, setCode] = useState<string>(defaultCode);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [geniusOutput, setGeniusOutput] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  
  const [world, setWorld] = useState<WorldState | null>(null);
  const [tick, setTick] = useState(0);

  const [resistanceEngaged, setResistanceEngaged] = useState(false);
  const [isBeaconActive, setIsBeaconActive] = useState(false);

  useEffect(() => {
    // Initialize with a system ready message on mount
    const existingLog = logs.find(log => log.content === 'System ready. Awaiting input.');
    if (!existingLog) {
        setLogs(prev => [...prev, { id: crypto.randomUUID(), type: 'system', content: 'System ready. Awaiting input.' }]);
    }
  }, [logs]);

  const addLog = useCallback((type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, { id: crypto.randomUUID(), type, content }]);
  }, []);
  
  // Initialize world state from sigil
  useEffect(() => {
    if (geniusOutput) {
      setWorld(sigilToWorldState(geniusOutput));
    } else {
      setWorld(null);
    }
  }, [geniusOutput]);

  // World evolution loop
  useEffect(() => {
    if (!world) return;

    const evolutionInterval = setInterval(() => {
        setWorld(currentWorld => evolveWorldState(currentWorld, resistanceEngaged));
        setTick(prev => prev + 1);
    }, 150); // Evolve world state at a regular interval

    return () => clearInterval(evolutionInterval);
  }, [world, resistanceEngaged]);


  const handlePullGenius = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setGeniusOutput(null);
    setExplanation(null);
    addLog('system', 'Digesting code essence...');

    try {
      const encoder = new TextEncoder();
      const codeBytes = encoder.encode(code);
      const hashBuffer = await crypto.subtle.digest('SHA-256', codeBytes);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      
      const sigil = base32Encode(new Uint8Array(hashBuffer));
      
      setGeniusOutput(sigil);
      addLog('letters', `Genius Sigil: ${sigil}`);

      // Check for anomalies
      const anomalyBytes = hashArray.filter(byte => byte > 200);
      if (anomalyBytes.length > 0) {
        addLog('system', `Anomalies detected! ${anomalyBytes.length} strange fluctuations... Querying the void...`);
        const digest = Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('');
        const result = await triggerAnomalyGeneration(digest, anomalyBytes.length);
        if (result && result.anomalyMessages) {
          result.anomalyMessages.forEach(message => {
            addLog('anomaly', `Alien Signal: ${message}`);
          });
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

  const handleFluxEvent = (event: Omit<FluxEvent, 'type'> & {type: string}) => {
    setWorld(w => applyFluxEventToWorld(w, event));
    addLog('system', `Flux event triggered: ${event.type}`);
  };

  const handleConscienceEvent = (event: Omit<ConscienceEvent, 'type'> & {type: string}) => {
      if (event.type === 'engage_beacon') setIsBeaconActive(true);
      if (event.type === 'ethical_drift_resistance') {
          setResistanceEngaged(prev => !prev);
      }
      setWorld(w => applyConscienceEventToWorld(w, event));
      addLog('system', `Conscience event triggered: ${event.type}`);
  };

  const fluxActions = {
      temporalShift: (direction: 'forward' | 'backward') => handleFluxEvent({ type: 'temporal_shift', direction }),
      realityFluxBurst: () => handleFluxEvent({ type: 'reality_flux_burst', intensity: 1.2 + Math.random() * 0.5 }),
      fluxOverload: () => handleFluxEvent({ type: 'flux_overload' }),
      dimensionalAnchorToggle: () => handleFluxEvent({ type: 'dimensional_anchor_toggle' }),
  };

  const conscienceActions = {
      engageBeacon: () => handleConscienceEvent({ type: 'engage_beacon' }),
      reinforceValues: () => handleConscienceEvent({ type: 'reinforce_values' }),
      toggleEthicalDriftResistance: () => handleConscienceEvent({ type: 'ethical_drift_resistance' }),
  };
  
  const mapEthicalAlignmentToString = (alignmentValue: number): string => {
    if (alignmentValue < 0.4) return "Neutral";
    if (alignmentValue < 0.7) return "Balanced";
    return "Harmony";
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          Octagon Alchemist
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Transmute code into cosmic insights.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        
        {/* Left Column */}
        <div className="xl:col-span-2 flex flex-col gap-6">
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
               {geniusOutput && (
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
                      disabled={isExplaining || isProcessing}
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

        {/* Center Column */}
        <div className="xl:col-span-2 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">The Sigil World</CardTitle>
                <CardDescription>
                  This is a living data-sculpture of your code's essence. The sigil—a unique fingerprint of your input—deterministically generates this pocket universe, defining its physical laws, ethical alignment, and visual structure. It is a direct, repeatable, and interactive translation of abstract logic into a dynamic, aesthetic form.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <SigilWorldVisualization world={world} tick={tick} />
              </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-1 flex flex-col gap-6">
            {world && (
                <>
                    <FluxControls 
                        fluxState={world.flux} 
                        actions={fluxActions}
                        disabled={isProcessing}
                    />
                    <ConscientiousnessCoreControls 
                        coreState={{
                            isBeaconActive: isBeaconActive,
                            ethicalAlignment: mapEthicalAlignmentToString(world.conscience.ethicalAlignment),
                            resistanceEngaged: resistanceEngaged,
                        }}
                        actions={conscienceActions}
                        disabled={isProcessing}
                    />
                </>
            )}
        </div>
      </div>
    </div>
  );
}
