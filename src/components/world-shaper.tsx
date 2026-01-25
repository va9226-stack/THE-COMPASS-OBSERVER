'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Feather } from 'lucide-react';
import type { WorldState } from '@/lib/sigil-engine';

interface WorldShaperProps {
    world: WorldState['visuals'];
    onShape: (newVisuals: Partial<WorldState['visuals']>) => void;
    disabled?: boolean;
}

export default function WorldShaper({ world, onShape, disabled }: WorldShaperProps) {
    const [orbitalRadius, setOrbitalRadius] = useState(world.orbitalRadius);
    const [ringCount, setRingCount] = useState(world.ringCount);
    const [gravityDefiance, setGravityDefiance] = useState(world.gravityDefiance);
    const [cityEmergenceRate, setCityEmergenceRate] = useState(world.cityEmergenceRate);

    useEffect(() => {
        setOrbitalRadius(world.orbitalRadius);
        setRingCount(world.ringCount);
        setGravityDefiance(world.gravityDefiance);
        setCityEmergenceRate(world.cityEmergenceRate);
    }, [world]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Feather className="h-6 w-6"/> World Shaper</CardTitle>
                <CardDescription>Use the Architect's tools to reshape the world's aesthetic form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
                <div className="space-y-3">
                    <Label htmlFor="radius-slider">Orbital Radius ({orbitalRadius.toFixed(0)})</Label>
                    <Slider
                        id="radius-slider"
                        min={50}
                        max={250}
                        step={1}
                        value={[orbitalRadius]}
                        onValueChange={(value) => setOrbitalRadius(value[0])}
                        onValueCommit={(value) => onShape({ orbitalRadius: value[0] })}
                        disabled={disabled}
                    />
                </div>
                <div className="space-y-3">
                    <Label htmlFor="rings-slider">Ring Count ({ringCount})</Label>
                     <Slider
                        id="rings-slider"
                        min={1}
                        max={7}
                        step={1}
                        value={[ringCount]}
                        onValueChange={(value) => setRingCount(value[0])}
                        onValueCommit={(value) => onShape({ ringCount: value[0] })}
                        disabled={disabled}
                    />
                </div>
                <div className="space-y-3">
                    <Label htmlFor="gravity-slider">Gravity Defiance ({(gravityDefiance * 100).toFixed(0)}%)</Label>
                     <Slider
                        id="gravity-slider"
                        min={0}
                        max={1}
                        step={0.01}
                        value={[gravityDefiance]}
                        onValueChange={(value) => setGravityDefiance(value[0])}
                        onValueCommit={(value) => onShape({ gravityDefiance: value[0] })}
                        disabled={disabled}
                    />
                </div>
                <div className="space-y-3">
                    <Label htmlFor="emergence-slider">City Emergence ({(cityEmergenceRate * 100).toFixed(0)}%)</Label>
                    <Slider
                        id="emergence-slider"
                        min={0}
                        max={1}
                        step={0.01}
                        value={[cityEmergenceRate]}
                        onValueChange={(value) => setCityEmergenceRate(value[0])}
                        onValueCommit={(value) => onShape({ cityEmergenceRate: value[0] })}
                        disabled={disabled}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
