import type { Layer } from "./types";

export interface IslandLocation {
  id: string;
  name: string;
  layer: Layer;
  x: number;
  y: number;
  prompt: string;
  flavorText: string;
}

export const LAYER_INFO: Record<Layer, { label: string; percent: string; description: string; color: number }> = {
  environment: {
    label: "Environment",
    percent: "20%",
    description: "The conditions that let your brilliance show up — the people, energy, and rhythms you thrive in.",
    color: 0x3fa9f5,
  },
  action: {
    label: "Potent Actions",
    percent: "4%",
    description: "The things you do so naturally you barely notice them — but they're the reason you create outsized results.",
    color: 0xf5a623,
  },
  identity: {
    label: "Core Identity",
    percent: "0.8%",
    description: "The beliefs about who you are that power everything else.",
    color: 0xd0021b,
  },
};

export const ISLAND_LOCATIONS: IslandLocation[] = [
  {
    id: "landing-cove",
    name: "Landing Cove",
    layer: "environment",
    x: 400,
    y: 620,
    flavorText: "Your boat washes up here. A weathered sign reads: 'Welcome, Castaway.'",
    prompt:
      "Think of a story from your life where you created a meaningful result AND had fun / felt fulfilled in the journey. What happened?",
  },
  {
    id: "tidepools",
    name: "Tidepools of Connection",
    layer: "environment",
    x: 180,
    y: 460,
    flavorText: "Clear water reveals tiny ecosystems thriving together.",
    prompt:
      "Across the times you've thrived, what patterns show up in the people, energy, or structure around you? Where do you feel safest and most yourself?",
  },
  {
    id: "action-springs",
    name: "Potent Action Springs",
    layer: "action",
    x: 640,
    y: 420,
    flavorText: "The water here moves with unusual purpose, like it knows exactly where it's going.",
    prompt:
      "Describe a moment when you tackled a challenge with a solution that was unmistakably your own — a true reflection of your unique approach.",
  },
  {
    id: "echo-canyon",
    name: "Echo Canyon",
    layer: "action",
    x: 760,
    y: 260,
    flavorText: "Shout something here and it comes back to you, over and over.",
    prompt:
      "What's a comment people give you again and again — something you shrug off as 'that's just how I am'? That's often your 4% talking.",
  },
  {
    id: "identity-peak",
    name: "Identity Peak",
    layer: "identity",
    x: 420,
    y: 140,
    flavorText: "The summit of the island. The air feels clearer up here.",
    prompt: "Who are three people you look up to, and why? (The traits you admire in them often live in you too.)",
  },
  {
    id: "summit-shrine",
    name: "Summit Shrine",
    layer: "identity",
    x: 260,
    y: 200,
    flavorText: "An old shrine, worn smooth by castaways who stood here before you.",
    prompt: "What do you believe about yourself at your core — even when no one is watching or applauding?",
  },
];
