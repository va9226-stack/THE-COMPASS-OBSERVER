'use client';
import { Button } from "@/components/ui/button";
import type { Enhancement } from "@/lib/geminiEnhancer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Zap, Clock, HeartHandshake, Wand2, Ghost, RefreshCw } from "lucide-react";

interface EnhancementControlsProps {
    onEnhance: (enh: Enhancement) => void;
    onReset: () => void;
    disabled?: boolean;
}

export default function EnhancementControls({ onEnhance, onReset, disabled }: EnhancementControlsProps) {
  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">World Enhancer</CardTitle>
            <CardDescription>Directly manipulate the fabric of the Sigil World. Apply temporary mutations to its core parameters.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 justify-center">
            <Button disabled={disabled} variant="outline" onClick={() => onEnhance({ type: "flux_boost", intensity: 0.5 })}>
                <Zap className="mr-2"/> Boost Flux
            </Button>
            <Button disabled={disabled} variant="outline" onClick={() => onEnhance({ type: "temporal_acceleration", intensity: 0.7 })}>
                <Clock className="mr-2"/> Accelerate Time
            </Button>
            <Button disabled={disabled} variant="outline" onClick={() => onEnhance({ type: "ethical_amplifier", intensity: 0.3 })}>
                <HeartHandshake className="mr-2"/> Amplify Ethics
            </Button>
            <Button disabled={disabled} variant="outline" onClick={() => onEnhance({ type: "visual_mutation", intensity: 0.6 })}>
                <Wand2 className="mr-2"/> Mutate Visuals
            </Button>
            <Button disabled={disabled} variant="outline" onClick={() => onEnhance({ type: "ghost_projection", intensity: 0.8 })}>
                <Ghost className="mr-2"/> Project Ghost
            </Button>
            <Button disabled={disabled} variant="secondary" onClick={onReset}>
                <RefreshCw className="mr-2"/> Reset World
            </Button>
        </CardContent>
    </Card>
  );
}
