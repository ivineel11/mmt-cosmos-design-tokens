import { notFound } from "next/navigation";
import Guide from "../Guide";
import Comparison from "./Comparison";

export default function TokensPrototype() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Guide startPage="Tokens" tokensCover={<Comparison />} />;
}
