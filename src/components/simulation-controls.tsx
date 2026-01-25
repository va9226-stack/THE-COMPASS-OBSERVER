'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { BrainCircuit } from 'lucide-react';
import type { SimulationMode } from '@/lib/math-core';
import { cn } from '@/lib/utils';

interface SimulationControlsProps {
    mode: SimulationMode;
    onModeChange: (mode: SimulationMode) => void;
    className?: string;
}

export default function SimulationControls({ mode, onModeChange, className }: SimulationControlsProps) {
    return (
        <Card className={cn(className)}>
            <CardHeader>
                <CardTitle className="font-headline">Simulation Mode</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between space-x-2 rounded-md border p-4">
                    <Label htmlFor="simulation-mode-switch" className="flex flex-col space-y-1 cursor-pointer">
                        <span className="font-bold flex items-center">
                            <BrainCircuit className="mr-2 h-5 w-5" />
                            {mode === 'agents' ? 'Agents' : 'Statues'}
                        </span>
                        <span className="font-normal leading-snug text-muted-foreground">
                            {mode === 'agents' ? 'Nodes move and interact.' : 'Nodes are static.'}
                        </span>
                    </Label>
                    <Switch
                        id="simulation-mode-switch"
                        checked={mode === 'agents'}
                        onCheckedChange={(checked) => onModeChange(checked ? 'agents' : 'statues')}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
