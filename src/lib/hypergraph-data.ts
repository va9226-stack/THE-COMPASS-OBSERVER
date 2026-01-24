export type HypergraphNode = {
    id: string;
    title: string;
    node_type: "start" | "decision" | "observation" | "ending";
    flux_level: number;
    temporal_phase: number;
    processing_multiplier: number;
    dimensional_anchor: boolean;
    ethical_alignment: "neutral" | "harmony" | "dissonance";
    parent_id: string | null;
    position: { x: number; y: number };
    visual: { color: string; glow: boolean; scale: number };
};

export const hypergraphNodes: HypergraphNode[] = [
    {
      "id": "node_01",
      "title": "Start Node",
      "node_type": "start",
      "flux_level": 1.21,
      "temporal_phase": 0.0,
      "processing_multiplier": 1.0,
      "dimensional_anchor": true,
      "ethical_alignment": "neutral",
      "parent_id": null,
      "position": { "x": 100, "y": 300 },
      "visual": { "color": "green", "glow": false, "scale": 1 }
    },
    {
      "id": "node_02",
      "title": "Decision Point A",
      "node_type": "decision",
      "flux_level": 1.21,
      "temporal_phase": 0.0,
      "processing_multiplier": 1.0,
      "dimensional_anchor": true,
      "ethical_alignment": "neutral",
      "parent_id": "node_01",
      "position": { "x": 350, "y": 150 },
      "visual": { "color": "purple", "glow": false, "scale": 1 }
    },
    {
      "id": "node_03",
      "title": "Observation Node",
      "node_type": "observation",
      "flux_level": 1.21,
      "temporal_phase": 0.0,
      "processing_multiplier": 1.0,
      "dimensional_anchor": true,
      "ethical_alignment": "neutral",
      "parent_id": "node_01",
      "position": { "x": 350, "y": 450 },
      "visual": { "color": "blue", "glow": false, "scale": 1 }
    },
    {
      "id": "node_04",
      "title": "Ending Node",
      "node_type": "ending",
      "flux_level": 1.21,
      "temporal_phase": 0.0,
      "processing_multiplier": 1.0,
      "dimensional_anchor": true,
      "ethical_alignment": "neutral",
      "parent_id": "node_02",
      "position": { "x": 600, "y": 150 },
      "visual": { "color": "orange", "glow": false, "scale": 1 }
    }
];
