export type HypergraphNode = {
    id: string;
    title: string;
    node_type: "start" | "decision" | "observation" | "ending" | "capital_district" | "district";
    parent_id: string | null;
    ring: number;
    angle?: number;
    metrics: {
        flux_level: number;
        temporal_phase: number;
        processing_multiplier: number;
        dimensional_anchor: boolean;
        ethical_alignment: "neutral" | "good" | "harmony";
        projected_processing?: number;
        reality_coherence?: number;
        integrity_score?: number;
    };
    visual: { 
        color: string; 
        glow: boolean; 
        scale: number, 
        opacity?: number,
        rotation_speed: number,
        floating: boolean;
    };
    metadata?: {
        project_id?: string;
        google_account?: string;
        lexicon_type?: string;
    };
    futureStates?: any[];
};

export const hypergraphNodes: HypergraphNode[] = [
    {
      "id": "core_district",
      "title": "The Compass Observer",
      "node_type": "capital_district",
      "ring": 0,
      "parent_id": null,
      "metrics": {
        "flux_level": 2.5,
        "temporal_phase": 0.0,
        "processing_multiplier": 2.0,
        "ethical_alignment": "good",
        "dimensional_anchor": false,
        "reality_coherence": 1.0,
        "integrity_score": 1.0
      },
      "visual": {
        "color": "gold",
        "scale": 2,
        "glow": true,
        "rotation_speed": 0.0005,
        "floating": true,
        "opacity": 1
      },
      "metadata": {
        "project_id": "studio-8093722658-d0231",
        "google_account": "va9226@gmail.com",
        "lexicon_type": "core_district"
      },
      "futureStates": []
    },
    {
      "id": "node_01",
      "title": "Crater A",
      "node_type": "district",
      "ring": 1,
      "parent_id": "core_district",
      "metrics": {
        "flux_level": 1.8,
        "temporal_phase": 0.1,
        "processing_multiplier": 1.5,
        "ethical_alignment": "neutral",
        "dimensional_anchor": false,
        "reality_coherence": 0.8,
        "integrity_score": 0.9
      },
      "visual": {
        "color": "purple",
        "scale": 1.5,
        "glow": true,
        "rotation_speed": 0.002,
        "floating": true,
        "opacity": 1
      },
      "metadata": {
        "lexicon_type": "district"
      },
      "futureStates": []
    },
    {
      "id": "node_02",
      "title": "Crater B",
      "node_type": "district",
      "ring": 1,
      "parent_id": "core_district",
      "metrics": {
        "flux_level": 1.6,
        "temporal_phase": -0.1,
        "processing_multiplier": 1.3,
        "ethical_alignment": "neutral",
        "dimensional_anchor": false,
        "reality_coherence": 0.85,
        "integrity_score": 0.95
      },
      "visual": {
        "color": "blue",
        "scale": 1.3,
        "glow": true,
        "rotation_speed": -0.0015,
        "floating": true,
        "opacity": 1
      },
      "metadata": {
        "lexicon_type": "district"
      },
      "futureStates": []
    },
    {
      "id": "node_03",
      "title": "Crater C",
      "node_type": "district",
      "ring": 2,
      "parent_id": "node_01",
      "metrics": {
        "flux_level": 1.2,
        "temporal_phase": 0.2,
        "processing_multiplier": 1.1,
        "ethical_alignment": "neutral",
        "dimensional_anchor": false,
        "reality_coherence": 0.9,
        "integrity_score": 0.8
      },
      "visual": {
        "color": "red",
        "scale": 1.1,
        "glow": false,
        "rotation_speed": 0.005,
        "floating": true,
        "opacity": 1
      },
      "metadata": {
        "lexicon_type": "district"
      },
      "futureStates": []
    },
    {
        "id": "node_04",
        "title": "Crater D",
        "node_type": "district",
        "ring": 2,
        "parent_id": "node_01",
        "metrics": {
          "flux_level": 1.1,
          "temporal_phase": -0.3,
          "processing_multiplier": 1.4,
          "ethical_alignment": "neutral",
          "dimensional_anchor": false,
          "reality_coherence": 0.75,
          "integrity_score": 0.88
        },
        "visual": {
          "color": "green",
          "scale": 1.2,
          "glow": false,
          "rotation_speed": -0.003,
          "floating": true,
          "opacity": 1
        },
        "metadata": {
          "lexicon_type": "district"
        },
        "futureStates": []
      },
      {
        "id": "node_05",
        "title": "Crater E",
        "node_type": "district",
        "ring": 2,
        "parent_id": "node_02",
        "metrics": {
          "flux_level": 1.4,
          "temporal_phase": 0.4,
          "processing_multiplier": 1.2,
          "ethical_alignment": "neutral",
          "dimensional_anchor": false,
          "reality_coherence": 0.92,
          "integrity_score": 0.7
        },
        "visual": {
          "color": "orange",
          "scale": 1.4,
          "glow": true,
          "rotation_speed": 0.004,
          "floating": true,
          "opacity": 1
        },
        "metadata": {
          "lexicon_type": "district"
        },
        "futureStates": []
      }
];
