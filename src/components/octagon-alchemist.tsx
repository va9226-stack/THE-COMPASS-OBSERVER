'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import NexusLog, { type LogEntry } from '@/components/nexus-log';
import { triggerAnomalyGeneration, triggerExplanation } from '@/app/actions';
import { Loader2, Sparkles } from 'lucide-react';
import { base32Encode } from '@/lib/sigil-engine';
import OctagonNexus, { type AnimationTrigger } from './octagon-nexus';
import { hypergraphNodes } from '@/lib/hypergraph-data';
import ThreatMonitor, { type ThreatLevel } from './threat-monitor';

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
  const [animationTrigger, setAnimationTrigger] = useState<AnimationTrigger | null>(null);
  const [threatLevel, setThreatLevel] = useState<ThreatLevel>('none');
  const [lastScan, setLastScan] = useState<string>(new Date().toLocaleTimeString());

  const addLog = useCallback((type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, { id: crypto.randomUUID(), type, content }]);
  }, []);

  const calculateThreatLevel = (hash: number[]): ThreatLevel => {
    // Check for a specific "redcoat" signature (e.g., 17 and 76, for 1776)
    for (let i = 0; i < hash.length - 1; i++) {
        if (hash[i] === 17 && hash[i+1] === 76) {
            return 'imminent';
        }
    }
    
    const highThreatBytes = hash.filter(byte => byte > 240).length;
    if (highThreatBytes > 3) {
        return 'high';
    }

    const mediumThreatBytes = hash.filter(byte => byte > 220).length;
    if (mediumThreatBytes > 5) {
        return 'medium';
    }

    const lowThreatBytes = hash.filter(byte => byte > 190).length;
    if (lowThreatBytes > 8) {
        return 'low';
    }

    return 'none';
  };

  const handlePullGenius = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setGeniusOutput(null);
    setExplanation(null);
    setAnimationTrigger(null);
    addLog('system', 'Digesting code essence...');

    try {
      const encoder = new TextEncoder();
      const codeBytes = encoder.encode(code);
      const hashBuffer = await crypto.subtle.digest('SHA-256', codeBytes);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      
      const sigil = base32Encode(new Uint8Array(hashBuffer));
      
      setGeniusOutput(sigil);
      addLog('letters', `Genius Sigil: ${sigil}`);
      setAnimationTrigger({ hashArray, key: Date.now() });
      addLog('system', `HYPERGRAPH initialized from sigil.`);

      // Scan for threats
      const newThreatLevel = calculateThreatLevel(hashArray);
      setThreatLevel(newThreatLevel);
      setLastScan(new Date().toLocaleTimeString());
      if (newThreatLevel === 'imminent') {
        addLog('anomaly', '!!! IMMINENT THREAT DETECTED: Signature "Redcoat" !!!');
      } else if (newThreatLevel !== 'none') {
        addLog('system', `Threat scan complete. Level: ${newThreatLevel.toUpperCase()}`);
      }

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
            <OctagonNexus nodes={hypergraphNodes} animationTrigger={animationTrigger} />
            <ThreatMonitor threatLevel={threatLevel} lastScan={lastScan} />
        </div>
      </div>
    </div>
  );
}
