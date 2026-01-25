'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import OctagonNexus, { type AnimationTrigger } from '@/components/octagon-nexus';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { triggerAnomalyGeneration, triggerExplanation } from '@/app/actions';
import { Loader2, Sparkles } from 'lucide-react';
import { useFluxCapacitor } from '@/lib/flux-capacitor';
import FluxControls from './flux-controls';
import { useConscientiousnessCore } from '@/lib/conscientiousness-core';
import ConscientiousnessCoreControls from './conscientiousness-core-controls';
import { hypergraphNodes, type HypergraphNode } from '@/lib/hypergraph-data';
import { applyFluxEvent, applyConscienceEvent, mutateNode, projectStateFromSigil, type FluxEvent, type ConscienceEvent, type SimulationMode } from '@/lib/math-core';
import SimulationControls from './simulation-controls';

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

const initializeNodes = (nodes: HypergraphNode[]): HypergraphNode[] => {
    const nodesByRing: { [key: number]: HypergraphNode[] } = {};
    nodes.forEach(node => {
        if (!nodesByRing[node.ring]) {
            nodesByRing[node.ring] = [];
        }
        nodesByRing[node.ring].push(node);
    });

    return nodes.map(node => {
        if (node.ring === 0) {
            return { ...node, angle: 0 };
        }
        const ringNodes = nodesByRing[node.ring];
        const indexInRing = ringNodes.findIndex(n => n.id === node.id);
        const angleStep = (2 * Math.PI) / (ringNodes.length || 1);
        return {
            ...node,
            angle: indexInRing * angleStep
        };
    });
};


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
  const [geniusOutput, setGeniusOutput] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [animationTrigger, setAnimationTrigger] = useState<AnimationTrigger | null>(null);
  const [nodes, setNodes] = useState<HypergraphNode[]>(() => initializeNodes(JSON.parse(JSON.stringify(hypergraphNodes))));
  const [simulationMode, setSimulationMode] = useState<SimulationMode>('agents');
  const lastUpdateTime = useRef(Date.now());

  const addLog = (type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, { id: crypto.randomUUID(), type, content }]);
  };

  const applyEventToNodes = (event: FluxEvent | ConscienceEvent) => {
    setNodes(currentNodes =>
      currentNodes.map(node => {
        const newNode = { ...node };
        if ('direction' in event || 'intensity' in event || event.type.includes('flux') || event.type.includes('anchor')) {
            applyFluxEvent(newNode, event as FluxEvent);
        } else {
            applyConscienceEvent(newNode, event as ConscienceEvent);
        }
        return newNode;
      })
    );
  };

  const {
    resistanceEngaged,
    engageBeacon,
    reinforceValues,
    toggleEthicalDriftResistance,
  } = useConscientiousnessCore(addLog.bind(null, 'system'));

  const {
    engageFluxCapacitor,
    temporalShift,
    realityFluxBurst,
    fluxOverload,
    dimensionalAnchorToggle,
  } = useFluxCapacitor(addLog.bind(null, 'system'), resistanceEngaged);

  // Continuous mutation loop
  useEffect(() => {
    let animationFrameId: number;
    const runSimulation = () => {
        const now = Date.now();
        const deltaTime = (now - lastUpdateTime.current) / 1000; // time in seconds
        lastUpdateTime.current = now;

        setNodes(currentNodes => {
            const fluxFactor = 1.2;
            const ethicsFactor = 0.8;
            
            const newNodes = currentNodes.map(node => {
                // Deep copy the node to avoid direct state mutation
                const mutatedNode = JSON.parse(JSON.stringify(node));
                mutateNode(mutatedNode, fluxFactor, ethicsFactor, simulationMode, currentNodes);
                return mutatedNode;
            });
            return newNodes;
        });
        animationFrameId = requestAnimationFrame(runSimulation);
    };
    animationFrameId = requestAnimationFrame(runSimulation);
    return () => cancelAnimationFrame(animationFrameId);
  }, [resistanceEngaged, simulationMode]);


  const handleEngageBeacon = () => {
    const event = engageBeacon();
    applyEventToNodes(event);
  };
  
  const handleReinforceValues = () => {
    const event = reinforceValues();
    applyEventToNodes(event);
  };

  const handleToggleResistance = () => {
      const event = toggleEthicalDriftResistance();
      applyEventToNodes(event);
  };

  const handleStabilizeFlux = () => {
      addLog('system', "⚖️ FLUX STABILIZED: All temporal parameters normalized via Conscientiousness Core.");
      const event: ConscienceEvent = { type: 'engage_beacon' };
      applyEventToNodes(event);
  };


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
      
      // Project the deterministic state from the generated sigil (hash)
      addLog('system', 'Projecting repeatable system state from sigil...');
      const sigilState = projectStateFromSigil(hashArray);
      setNodes(currentNodes =>
        currentNodes.map(node => {
          const newNode = {
            ...node,
            metrics: {
              ...node.metrics,
              ...sigilState,
            },
          };
          // Preserve special status of the core node
          if (node.ring === 0) {
            newNode.metrics.flux_level = 2.5;
            newNode.metrics.processing_multiplier = 2.0;
            newNode.metrics.ethical_alignment = "good";
          }
          return newNode;
        })
      );

      const letters = hashArray.map(b => String.fromCharCode(65 + (b % 26))).join('');
      setGeniusOutput(letters);
      addLog('letters', `Genius Letters: ${letters}`);

      // Trigger animation in the nexus
      setAnimationTrigger({ hashArray, key: Math.random() });

      // Check for anomalies
      for (const byte of hashArray) {
        if (byte > 200 * (resistanceEngaged ? 1.5 : 1)) { // Harder to trigger anomaly with resistance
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

  // Derive metrics for the control panels from the system's state.
  const displayMetrics = useMemo(() => {
    if (nodes.length === 0) return {
        flux_level: 0,
        temporal_phase: 0,
        reality_coherence: 0,
        processing_multiplier: 0,
        dimensional_anchor: false,
        ethicalAlignment: 'neutral',
        isBeaconActive: false,
        resistanceEngaged: false,
    };
    
    const avgFlux = nodes.reduce((acc, n) => acc + n.metrics.flux_level, 0) / nodes.length;
    const avgProcessing = nodes.reduce((acc, n) => acc + n.metrics.processing_multiplier, 0) / nodes.length;
    const avgCoherence = nodes.reduce((acc, n) => acc + (n.metrics.reality_coherence ?? 0.8), 0) / nodes.length;
    const firstNode = nodes[0];

    return {
        flux_level: avgFlux,
        temporal_phase: firstNode.metrics.temporal_phase,
        reality_coherence: avgCoherence,
        processing_multiplier: avgProcessing,
        dimensional_anchor: firstNode.metrics.dimensional_anchor,
        ethicalAlignment: firstNode.metrics.ethical_alignment,
        isBeaconActive: nodes.some(n => n.metrics.ethical_alignment === 'harmony'),
        resistanceEngaged: resistanceEngaged,
    };
  }, [nodes, resistanceEngaged]);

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
                    <CardDescription>The distilled letters from the code's soul.</CardDescription>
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
            <OctagonNexus animationTrigger={animationTrigger} nodes={nodes} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <FluxControls 
                fluxState={displayMetrics}
                actions={{
                  temporalShift: (dir) => applyEventToNodes(temporalShift(dir)),
                  realityFluxBurst: () => applyEventToNodes(realityFluxBurst()),
                  stabilizeFlux: handleStabilizeFlux,
                  fluxOverload: () => applyEventToNodes(fluxOverload()),
                  dimensionalAnchorToggle: () => applyEventToNodes(dimensionalAnchorToggle()),
                }}
              />
              <ConscientiousnessCoreControls
                coreState={displayMetrics}
                actions={{
                  engageBeacon: handleEngageBeacon,
                  reinforceValues: handleReinforceValues,
                  toggleEthicalDriftResistance: handleToggleResistance,
                }}
              />
              <SimulationControls 
                mode={simulationMode} 
                onModeChange={setSimulationMode} 
                className="sm:col-span-2"
              />
            </div>
        </div>
      </div>
    </div>
  );
}
