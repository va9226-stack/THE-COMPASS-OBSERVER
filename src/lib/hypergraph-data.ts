export type HypergraphNode = {
    id: string;
    title: string;
    node_type: "start" | "decision" | "observation" | "ending" | "capital_district";
    parent_id: string | null;
    position: { x: number; y: number };
    metrics: {
        flux_level: number;
        temporal_phase: number;
        processing_multiplier: number;
        dimensional_anchor: boolean;
        ethical_alignment: "neutral" | "harmony" | "dissonance";
    };
    visual: { 
        color: string; 
        glow: boolean; 
        scale: number, 
        opacity?: number,
        logo?: string;
    };
    metadata?: {
        project_id?: string;
        google_account?: string;
    };
    futureStates?: any[];
};

export const hypergraphNodes: HypergraphNode[] = [
    {
        "id": "octagon_alchemist_core",
        "title": "Octagon Alchemist",
        "node_type": "capital_district",
        "parent_id": null,
        "position": { "x": 100, "y": 300 },
        "metrics": {
          "flux_level": 1.5,
          "temporal_phase": 0.0,
          "processing_multiplier": 1.2,
          "dimensional_anchor": true,
          "ethical_alignment": "harmony"
        },
        "visual": {
          "color": "gold",
          "scale": 1.8,
          "glow": true,
          "opacity": 1,
          "logo": "firebase_logo.png"
        },
        "metadata": {
          "project_id": "studio-8093722658-d0231",
          "google_account": "va9226@gmail.com"
        },
        "futureStates": []
    },
    {
      "id": "node_01",
      "title": "Crater 1",
      "node_type": "start",
      "parent_id": "octagon_alchemist_core",
      "position": { "x": 300, "y": 300 },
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
      "position": { "x": 500, "y": 150 },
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
      "position": { "x": 500, "y": 450 },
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
      "position": { "x": 700, "y": 150 },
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
