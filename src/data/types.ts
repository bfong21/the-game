// Core data model for a castaway's journey around Curiosity Island.
// Kept flat and JSON-serializable on purpose: SaveManager persists it to
// localStorage today, and the same shape can be POSTed to a backend later
// without a rewrite.

export type Layer = "environment" | "action" | "identity";
// environment = the 20% (ideal conditions), action = the 4% (potent actions/qualities),
// identity = the 0.8% (core beliefs)

export interface Avatar {
  name: string;
  colorHex: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  locationId: string;
  layer: Layer;
  prompt: string;
  answer: string;
  createdAt: string;
}

export interface PlayerProfile {
  schemaVersion: 1;
  avatar: Avatar | null;
  journal: JournalEntry[];
  visitedLocationIds: string[];
}

export function createEmptyProfile(): PlayerProfile {
  return {
    schemaVersion: 1,
    avatar: null,
    journal: [],
    visitedLocationIds: [],
  };
}
