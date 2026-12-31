import { ExternalLink } from "lucide-react";
import type { Settings } from "./examples";
import { directory, type ComponentName } from "./directory";

const nodes: Record<ComponentName, string | ((values: Settings) => string)> = {
  button: "58-202",
  badge: "683-2823",
  "chip-vertical": "592-327",
  "phone-input": (values) => (values["Show Country"] ? "1026-410" : "1011-900"),
  list: "797-4533",
  menu: (values) => (values.Density === "compact" ? "781-4046" : "781-3973"),
  "segmented-control": "765-186",
  slider: "811-1622",
  switch: "731-172",
  tab: (values) => (values.Type === "secondary" ? "697-59" : "694-2811"),
  tooltip: "881-362",
  checkbox: "3250-290",
  radio: "3255-206",
  snackbar: "637-3233",
  input: "1011-900",
  chip: "559-2943",
};

export function FigmaLink({
  topic,
  values,
}: {
  topic: ComponentName;
  values: Settings;
}) {
  const node = nodes[topic];
  return (
    <a
      className="bi-figma"
      href={
        "https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=" +
        (typeof node === "function" ? node(values) : node)
      }
    >
      <span>
        <span>Open {directory[topic].title} in </span>Figma
      </span>
      <ExternalLink size={15} aria-hidden />
    </a>
  );
}
