import { GeistSans } from "geist/font/sans";
import Lab from "./Lab";

export const metadata = {
  title: "Motion Lab · Cosmos",
  description: "Compare and tune Cosmos component interactions with DialKit.",
};

export default function MotionLabPage() {
  return (
    <div className={GeistSans.variable}>
      <Lab />
    </div>
  );
}
