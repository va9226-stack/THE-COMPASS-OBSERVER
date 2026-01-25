'use client';

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32DecodeRestricted(input: string): Uint8Array {
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (const char of input.replace(/=+$/, "")) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;

    value = (value << 5) | idx;
    bits += 5;

    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(output);
}

export type WorldState = ReturnType<typeof mapSigilToState>;

export function mapSigilToState(bytes: Uint8Array) {
  const b = (i: number) => bytes[i % bytes.length] ?? 0;

  return {
    flux: {
      fluxLevel: 1.0 + (b(0) / 255) * 2.0,
      temporalPhase: (b(1) / 255) * Math.PI * 2,
      processingMultiplier: 0.5 + (b(2) / 255) * 2.5,
      realityCoherence: 0.7 + (b(3) / 255) * 0.3,
      dimensionalAnchor: (b(14) % 2) === 0,
    },

    conscience: {
      ethicalAlignment: b(4) / 255,
      integrityScore: b(5) / 255,
      guardianBias: ["PASSIVE", "BALANCED", "STRICT"][b(6) % 3] as "PASSIVE" | "BALANCED" | "STRICT"
    },

    hypergraph: {
      significancePull: (b(7) / 255) * 10,
      threadWeightBias: b(8) / 255,
      knotDensity: 1 + (b(9) % 8)
    },

    visuals: {
      orbitalRadius: 50 + (b(10) / 255) * 200,
      ringCount: 1 + (b(11) % 6),
      gravityDefiance: b(12) / 255,
      cityEmergenceRate: b(13) / 255
    },
    futureStates: [] as any[],
  };
}

export function sigilToWorldState(sigil: string) {
  const bytes = base32DecodeRestricted(sigil);
  return mapSigilToState(bytes);
}
