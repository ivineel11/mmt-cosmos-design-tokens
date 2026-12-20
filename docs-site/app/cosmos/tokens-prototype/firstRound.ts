import { layers, constellation } from "./relationships";
import { assembly, geometry, cascade } from "./components";
import { field } from "./field";

export const firstRound = [
  {
    key: "A",
    name: "Exploded layers",
    hint: "Move up and down to separate the three tiers, or tap the stack.",
    draw: layers,
  },
  {
    key: "B",
    name: "Token constellation",
    hint: "Hover or tap a node to trace its connections.",
    draw: constellation,
  },
  {
    key: "C",
    name: "Magnetic assembly",
    hint: "Move closer or tap to take the button apart.",
    draw: assembly,
  },
  {
    key: "D",
    name: "Token field",
    hint: "Brush across the tiles or tap to send a ripple.",
    draw: field,
  },
  {
    key: "E",
    name: "Shared geometry",
    hint: "Drag sideways to change all three corners, or tap to cycle sizes.",
    draw: geometry,
  },
  {
    key: "F",
    name: "Token cascade",
    hint: "Move sideways to follow the value, or tap to send it through.",
    draw: cascade,
  },
];
