'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { Loader2, Maximize, Minimize } from 'lucide-react';
import { base32Encode, sigilToWorldState, type WorldState } from '@/lib/sigil-engine';
import SigilWorldVisualization from './sigil-world-visualization';
import { evolveWorldState, applyFluxEventToWorld, applyConscienceEventToWorld } from '@/lib/world-engine';
import type { FluxEvent, ConscienceEvent } from '@/lib/math-core';
import FluxControls from './flux-controls';
import ConscientiousnessCoreControls from './conscientiousness-core-controls';
import ThreatMonitor, { type ThreatLevel } from './threat-monitor';
import WorldShaper from './world-shaper';

const defaultCode = `// Welcome to The Compass Observer.
// Place your code upon the altar to begin the observation.
// The essence of your logic will be distilled into a living world.

function deepThought(question) {
  const answer = 42;
  return {
    question: question,
    answer: answer,
    timestamp: "2024-01-01T00:00:00.000Z"
  };
}
`;

export default function CompassObserver() {
  const [code, setCode] = useState<string>(defaultCode);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [geniusOutput, setGeniusOutput] = useState<string | null>(null);
  
  const [world, setWorld] = useState<WorldState | null>(null);
  const [tick, setTick] = useState(0);

  const [resistanceEngaged, setResistanceEngaged] = useState(false);
  const [isBeaconActive, setIsBeaconActive] = useState(false);
  const [lastScan, setLastScan] = useState<string>('');
  const [isFullScreen, setIsFullScreen] = useState(false);


  useEffect(() => {
    // Initialize with a system ready message on mount, avoiding hydration errors.
    if (logs.length === 0) {
      setLogs([{ id: 'init', type: 'system', content: 'OBSERVER: System ready. Awaiting input for observation.' }]);
      setLastScan(new Date().toISOString());
    }
  }, [logs.length]);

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
        if (tick % 20 === 0) {
            setLastScan(new Date().toISOString());
        }
    }, 150); // Evolve world state at a regular interval

    return () => clearInterval(evolutionInterval);
  }, [world, resistanceEngaged, tick]);


  const handlePullGenius = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setGeniusOutput(null);
    addLog('system', 'Digesting code essence...');

    try {
      const encoder = new TextEncoder();
      const codeBytes = encoder.encode(code);
      const hashBuffer = await crypto.subtle.digest('SHA-256', codeBytes);
      
      const sigil = base32Encode(new Uint8Array(hashBuffer));
      
      setGeniusOutput(sigil);
      addLog('letters', `Observation Sigil (Seal): ${sigil}`);
      
      const observation = {
        event: "OBSERVATION",
        environment: "SIGIL_WORLD",
        fit: {
            compatible: true,
            reason: "Initial state observed. Seal is valid."
        },
        seal: sigil,
        timestamp: new Date().toISOString()
      };
      
      addLog('system', `OBSERVATION RECORDED:\n${JSON.stringify(observation, null, 2)}`);

      setLastScan(new Date().toISOString());

    } catch (error) {
      console.error('Error during observation:', error);
      addLog('system', 'An error occurred during the observation ritual.');
    } finally {
      setIsProcessing(false);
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

  const handleShapeWorld = useCallback((newVisuals: Partial<WorldState['visuals']>) => {
    setWorld(w => {
        if (!w) return null;
        const shapedWorld = {
            ...w,
            visuals: {
                ...w.visuals,
                ...newVisuals,
            }
        };
        addLog('system', `SYSTEM FIT: World shaped by Architect's hand. Visual parameters updated.`);
        return shapedWorld;
    });
  }, [addLog]);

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

  const calculateThreatLevel = (worldState: WorldState | null): ThreatLevel => {
    if (!worldState) return 'none';

    const { flux, conscience } = worldState;

    if (flux.fluxLevel > 2.8 && flux.realityCoherence < 0.75 && conscience.ethicalAlignment < 0.2) {
      return 'imminent';
    }
    if (flux.fluxLevel > 2.5 || flux.realityCoherence < 0.8) {
      return 'high';
    }
    if (flux.processingMultiplier > 2.5 && conscience.ethicalAlignment < 0.4) {
      return 'medium';
    }
    if (flux.fluxLevel > 2.0 || conscience.integrityScore < 0.7) {
      return 'low';
    }
    return 'none';
  };

  const threatLevel = calculateThreatLevel(world);

  return (
    <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          The Compass Observer
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          An interface for observing the nature of creation.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        
        {/* Left Column */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          <Card className="flex-grow">
            <CardHeader>
              <CardTitle className="font-headline">Code Altar</CardTitle>
              <CardDescription>
                Place your code upon the altar to begin the observation.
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
                    Observing...
                  </>
                ) : (
                  'Observe'
                )}
              </Button>
               {geniusOutput && (
                <Card className="mt-4 bg-background/30 border-primary/30">
                  <CardHeader>
                    <CardTitle className="font-headline text-primary">Observation Essence</CardTitle>
                    <CardDescription>The distilled sigil from the code's soul.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="font-mono text-center text-xl lg:text-2xl tracking-widest break-all p-4 bg-background/50 rounded-lg border border-primary/20 shadow-inner">
                      {geniusOutput}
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
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="max-w-[calc(100%-4rem)]">
                  <CardTitle className="font-headline">The Sigil World</CardTitle>
                  <CardDescription>
                    This is a living data-sculpture of your code's essence. The sigil—a unique fingerprint of your input—deterministically generates this pocket universe, defining its physical laws, ethical alignment, and visual structure. It is a direct, repeatable, and interactive translation of abstract logic into a dynamic, aesthetic form.
                  </CardDescription>
                </div>
                <Button variant="outline" size="icon" onClick={() => setIsFullScreen(true)} className="flex-shrink-0">
                    <Maximize className="h-4 w-4" />
                    <span className="sr-only">Enter Fullscreen</span>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <SigilWorldVisualization world={world} tick={tick} className="h-[600px]" />
              </CardContent>
            </Card>
            {isFullScreen && (
              <div className="fixed inset-0 z-50 bg-black/95 p-4 flex items-center justify-center animate-in fade-in-50">
                  <div className="relative w-full h-full">
                      <SigilWorldVisualization world={world} tick={tick} className="w-full h-full" />
                      <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white/70 hover:bg-white/10 hover:text-white" onClick={() => setIsFullScreen(false)}>
                          <Minimize className="h-6 w-6" />
                          <span className="sr-only">Exit Fullscreen</span>
                      </Button>
                  </div>
              </div>
            )}
        </div>

        {/* Right Column */}
        <div className="xl:col-span-1 flex flex-col gap-6">
            {world && (
                <>
                    <ThreatMonitor threatLevel={threatLevel} lastScan={lastScan} />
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
                    <WorldShaper 
                        world={world.visuals} 
                        onShape={handleShapeWorld}
                        disabled={isProcessing}
                    />
                </>
            )}
        </div>
      </div>
    </div>
  );
}
