import { DocsApp } from "@/components/DocsApp";
import tokens from "@/data/tokens.json";

export default function Home() {
  const { meta, primitives, semantic, contrastPairs } = tokens;
  return <DocsApp data={{ meta, primitives, semantic, contrastPairs }} />;
}
