export type HypergraphNode = {
    id: string;
    title: string;
    node_type: "start" | "decision" | "observation" | "ending";
    parent_id: string | null;
    position: { x: number; y: number };
    metrics: {
        flux_level: number;
        temporal_phase: number;
        processing_multiplier: number;
        dimensional_anchor: boolean;
        ethical_alignment: "neutral" | "harmony" | "dissonance";
    };
    visual: { color: string; glow: boolean; scale: number, opacity?: number };
    futureStates?: any[];
};

export const hypergraphNodes: HypergraphNode[] = [
    {
      "id": "node_01",
      "title": "Crater 1",
      "node_type": "start",
      "parent_id": null,
      "position": { "x": 100, "y": 300 },
      "metrics": {
        "flux_level": 1.21,
        "temporal_phase": 0.0,
        "processing_multiplier": 1.0,
        "dimensional_anchor": true,
        "ethical_alignment": "neutral"
      },
      "visual": { "color": "green", "scale": 1, "glow": false },
      "futureStates": []
    },
    {
      "id": "node_02",
      "title": "Crater 2",
      "node_type": "decision",
      "parent_id": "node_01",
      "position": { "x": 350, "y": 150 },
      "metrics": {
        "flux_level": 1.21,
        "temporal_phase": 0.0,
        "processing_multiplier": 1.0,
        "dimensional_anchor": true,
        "ethical_alignment": "neutral"
      },
      "visual": { "color": "purple", "scale": 1, "glow": false },
      "futureStates": []
    },
    {
      "id": "node_03",
      "title": "Crater 3",
      "node_type": "observation",
      "parent_id": "node_01",
      "position": { "x": 350, "y": 450 },
       "metrics": {
        "flux_level": 1.21,
        "temporal_phase": 0.0,
        "processing_multiplier": 1.0,
        "dimensional_anchor": true,
        "ethical_alignment": "neutral"
      },
      "visual": { "color": "blue", "scale": 1, "glow": false },
      "futureStates": []
    },
    {
      "id": "node_04",
      "title": "Crater 4",
      "node_type": "ending",
      "parent_id": "node_02",
      "position": { "x": 600, "y": 150 },
       "metrics": {
        "flux_level": 1.21,
        "temporal_phase": 0.0,
        "processing_multiplier": 1.0,
        "dimensional_anchor": true,
        "ethical_alignment": "neutral"
      },
      "visual": { "color": "orange", "scale": 1, "glow": false },
      "futureStates": []
    }
];
