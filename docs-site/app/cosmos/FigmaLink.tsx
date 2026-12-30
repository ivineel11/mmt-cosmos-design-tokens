import { ExternalLink } from "lucide-react";
import { directory } from "./directory";

export function FigmaLink({ topic, node }: { topic: string; node: string }) {
  return (
    <a
      className="bi-figma"
      href={
        "https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=" +
        node
      }
    >
      <span>
        <span>Open {directory[topic].title} in </span>Figma
      </span>
      <ExternalLink size={15} aria-hidden />
    </a>
  );
}
