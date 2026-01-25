'use client';

import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { Bot, Binary } from 'lucide-react';

export type LogEntry = {
  id: string;
  type: 'letters' | 'system';
  content: string;
};

interface NexusLogProps {
  logs: LogEntry[];
}

const logTypeStyles = {
  system: 'text-muted-foreground',
  letters: 'text-foreground',
};

const logTypeIcons = {
    system: <Bot className="h-4 w-4" />,
    letters: <Binary className="h-4 w-4" />,
}

export default function NexusLog({ logs }: NexusLogProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [logs]);

  return (
    <Card className="h-80 flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline">Nexus Log</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="space-y-3 pr-4">
            {logs.map(log => (
              <div key={log.id} className={cn('flex items-start gap-3 text-sm font-mono', logTypeStyles[log.type])}>
                <span className="mt-0.5">{logTypeIcons[log.type]}</span>
                <p className="flex-1 min-w-0 break-words whitespace-pre-wrap">{log.content}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
