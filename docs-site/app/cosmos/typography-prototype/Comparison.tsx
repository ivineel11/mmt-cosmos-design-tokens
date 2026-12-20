"use client";

import { HeroComparison } from "../hero-prototype/HeroComparison";
import { ribbon } from "./ribbon";
import { echo, wave } from "./letters";

const ideas = [
  {
    key: "A",
    name: "Curve editor",
    hint: "Pull a point on the letter and release it.",
    draw: null,
  },
  {
    key: "B",
    name: "Type ribbon",
    hint: "Drag to spin the ribbon. Move up or down to twist it.",
    draw: ribbon,
  },
  {
    key: "C",
    name: "Weight wave",
    hint: "Brush across the letters or tap to send a wave.",
    draw: wave,
  },
  {
    key: "D",
    name: "Echo",
    hint: "Drag the ampersand to fan out its outlines.",
    draw: echo,
  },
];

export default function Comparison() {
  return <HeroComparison topic="Typography" ideas={ideas} />;
}
