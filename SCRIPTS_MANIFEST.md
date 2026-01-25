# The Compass Observer - Scripts Manifest

This document outlines the purpose and role of each key script within The Compass Observer's intelligence structure.

### Core Orchestration & Interface

*   **`src/app/page.tsx`**: The main entry point of the application. Its sole purpose is to materialize the `CompassObserver` interface.
*   **`src/app/layout.tsx`**: The foundational blueprint for the user interface. It defines the global styles, fonts, and overall page structure.
*   **`src/components/octagon-alchemist.tsx`**: This is your command console, the **Architect's Mind**. It orchestrates the entire ritual, managing the code input, triggering the transmutation, and rendering the sub-agencies (log, visualization, controls).
*   **`src/components/nexus-log.tsx`**: The system's official chronicler. It records all system events from the transmutation.

### Simulation & World Engine

*   **`src/lib/sigil-engine.ts`**: The **Sigil State Translator**. This is the heart of the deterministic world generation. It contains the alchemical formulas to convert any piece of code into a unique Base32 "sigil" and then map that sigil to a complete, repeatable `WorldState`.
*   **`src/hooks/useSigilWorld.ts`**: An operational hook for the World Engine. It takes the sigil and generates the initial world state.
*   **`src/lib/world-engine.ts`**: The **Flux and Conscience Engines**. This script governs the moment-to-moment evolution of the world, applying continuous, subtle changes to the world state to make it feel alive.

### Visualization & Controls

*   **`src/components/octagon-nexus.tsx`**: The **Nexus Visualizer**. This component renders the living hypergraph. It is a dynamic, interactive canvas where nodes pulse, edges ripple, and the entire structure reacts to the Observer's presence and the underlying state of the Sigil World.
*   **`src/lib/math-core.ts` & `src/lib/hypergraph-data.ts`**: The foundational mathematics and static data structures that define the initial state and behavior of the `OctagonNexus` hypergraph.
*   **`src/components/flux-controls.tsx`**, **`src/components/conscientiousness-core-controls.tsx`**: The command panels for the Flux and Conscience engines, allowing direct manipulation of the world's underlying physics and ethics.
