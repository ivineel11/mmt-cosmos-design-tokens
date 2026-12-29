import { notFound } from "next/navigation";
import Preview from "./Preview";

const directions = [
  "split",
  "immersive",
  "altitude",
  "departures",
  "tags",
  "typography",
  "compare",
  "inter",
  "geist",
] as const;
export const dynamicParams = false;

export function generateStaticParams() {
  return directions.map((direction) => ({ direction }));
}

export default async function Direction({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;
  const name = directions.find((key) => key === direction);
  if (!name) notFound();
  return <Preview direction={name} />;
}
