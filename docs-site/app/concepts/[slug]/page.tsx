import data from "@/data/tokens.json";
import type { TokenData } from "@/lib/types";
import { notFound } from "next/navigation";
import { concepts } from "../concepts";
import Home from "../Home";

export function generateStaticParams() {
  return concepts.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
export default async function Concept({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const id = concepts.findIndex((c) => c.slug === slug);
  if (id < 0) notFound();
  const tokens = data as unknown as TokenData;
  const button = tokens.all.find(
    (t) => t.path === "button.bg-primary-default",
  )!;
  const fill = tokens.all.find((t) => t.path === button.reference)!;
  const brands = tokens.brands.map((brand) => {
    const role = brand.tokens["semantic:" + fill.path] ?? fill;
    return {
      name: brand.name,
      value: String(role.value),
      chain: [role.reference!, fill.path, button.path],
    };
  });
  return <Home id={id} brands={brands} count={tokens.all.length} />;
}
