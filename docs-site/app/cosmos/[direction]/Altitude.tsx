import { useState } from "react";
import { ArrowDown, Sun, Sunset } from "lucide-react";
import { Explore, swatch, type HeroProps } from "./shared";
import "./altitude.css";

const lights = [
  {
    name: "Daylight",
    Icon: Sun,
    colours: [
      "blue.950",
      "blue.800",
      "azure.800",
      "azure.400",
      "azure.100",
      "orange.200",
    ],
  },
  {
    name: "Dusk",
    Icon: Sunset,
    colours: [
      "violet.950",
      "fuchsia.900",
      "red.800",
      "pomegranate.400",
      "orange.300",
      "amber.100",
    ],
  },
];

export default function Altitude({ colours, tokens }: HeroProps) {
  const [light, setLight] = useState(colours ? 1 : 0);
  return (
    <div className="altitude text-(--color-neutral-0) @container">
      <div className="altitude-scene" data-dusk={light === 1}>
        <div className="altitude-title absolute flex flex-col items-center justify-center gap-[1.2cqi] pt-[1.4cqi] text-center">
          <h1>{colours ? "Colours" : "Cosmos"}</h1>
          <p>
            {colours
              ? "Explore a palette inspired by the changing light."
              : "MakeMyTrip’s design language for travel."}
          </p>
        </div>
        <div className="altitude-tools">
          <Explore colours={colours} />
          <div
            role="group"
            aria-label="Mountain light"
            className="altitude-switch"
          >
            {lights.map(({ name, Icon }, i) => (
              <button
                key={name}
                onClick={() => setLight(i)}
                aria-label={name}
                aria-pressed={light === i}
              >
                <Icon size={19} /> <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {colours && (
        <div
          className="altitude-stops grid grid-cols-6"
          role="group"
          aria-label={lights[light].name + " colours"}
        >
          {lights[light].colours.map((id) => {
            const s = swatch(tokens, id);
            return (
              <button
                key={id}
                style={s.paint}
                onClick={s.jump}
                aria-label={"Open " + s.label + " " + s.shade + " palette"}
              >
                <span>
                  {s.label} {s.shade}
                </span>
                <code>{s.hex}</code>
                <ArrowDown size={19} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
