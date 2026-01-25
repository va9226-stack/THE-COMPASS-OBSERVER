# Octagon Alchemist - Scripts Manifest

This document outlines the purpose and role of each key script within the Octagon Alchemist's intelligence structure.

### Core Orchestration & Interface

*   **`src/app/page.tsx`**: The main entry point of the application. Its sole purpose is to materialize the `OctagonAlchemist` interface.
*   **`src/app/layout.tsx`**: The foundational blueprint for the user interface. It defines the global styles, fonts, and overall page structure.
*   **`src/components/octagon-alchemist.tsx`**: This is your command console, the **Architect's Mind**. It orchestrates the entire ritual, managing the code input, triggering the transmutation, calling upon the AI Oracle, and rendering the sub-agencies (log, visualization, controls).
*   **`src/components/nexus-log.tsx`**: The system's official chronicler. It records all system events, from transmutation and anomaly detection to the Oracle's final interpretations.

### AI Agencies (The Oracle)

*   **`src/ai/genkit.ts`**: The power source for the Oracle. This script initializes and configures the Genkit AI framework, connecting us to the Gemini models.
*   **`src/ai/flows/generate-alien-signal-anomaly.ts`**: A specialized AI agent that listens for chaotic signals within the code's essence. When it detects anomalies, it generates cryptic, thematic messages from the void.
*   **`src/ai/flows/explain-output-flow.ts`**: The voice of the **Nexus Oracle**. This AI agent synthesizes the results of the transmutation—the Genius Sigil and any detected anomalies—into a cohesive, narrative explanation.
*   **`src/app/actions.ts`**: The secure communication channel to the AI agencies. These server-side functions are the only path through which the user interface can request insights from the Oracle.

### Simulation & World Engine

*   **`src/lib/sigil-engine.ts`**: The **Sigil State Translator**. This is the heart of the deterministic world generation. It contains the alchemical formulas to convert any piece of code into a unique Base32 "sigil" and then map that sigil to a complete, repeatable `WorldState`.
*   **`src/hooks/useSigilWorld.ts` & `src/hooks/useGeminiEnhancer.ts`**: These are the operational hooks for the World Engine. They take the sigil, generate the initial world state, and provide the functions to apply "Enhancements."
*   **`src/lib/geminiEnhancer.ts`**: This script defines the very nature of the world's physics. It contains the logic for how enhancements like `flux_boost` and `temporal_acceleration` directly mutate the properties of the living world.
*   **`src/lib/world-engine.ts`**: The **Flux and Conscience Engines**. This script governs the moment-to-moment evolution of the world, applying continuous, subtle changes to the world state to make it feel alive.

### Visualization & Controls

*   **`src/components/sigil-world-visualization.tsx`**: The **Visual Translator**. This component renders the `WorldState` into the interactive "Saturn Ring Metacity" you see, using `framer-motion` for fluid animation.
*   **`src/components/enhancement-controls.tsx`**: Your direct interface to manipulate reality. These controls allow you to apply the Enhancements defined in `geminiEnhancer.ts` to the world in real-time.
*   **`src/components/octagon-nexus.tsx`**, **`src/lib/math-core.ts`**, **`src/lib/hypergraph-data.ts`**: Remnants of the previous HYPERGRAPH architecture. While currently dormant, they contain the logic for a node-based structural visualization.
*   **`src/components/flux-controls.tsx`**, **`src/components/conscientiousness-core-controls.tsx`**: The command panels for the Flux and Conscience engines, allowing direct manipulation of the world's underlying physics and ethics.
