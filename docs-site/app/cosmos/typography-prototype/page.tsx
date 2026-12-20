// Local comparison only. The main chapter uses the curve editor.
import { notFound } from "next/navigation";
import Guide from "../Guide";
import Comparison from "./Comparison";

export default function TypographyPrototype() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Guide startPage="Typography" typographyCover={<Comparison />} />;
}
