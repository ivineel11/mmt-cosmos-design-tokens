"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "../../../../../storybook/src/components/Button/Button";
import { Checkbox } from "../../../../../storybook/src/components/Checkbox/Checkbox";
import { saveBaggage } from "../../../save-baggage";

// A test fixture, not a booking route in the exported docs.
export default function BaggageFixture() {
  const [selected, setSelected] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const [receipt, setReceipt] = useState<string[] | null>(null);
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setState("saving");
    try {
      setReceipt(await saveBaggage(selected));
    } catch {
      pending.current = false;
      setState("failed");
    }
  }

  if (receipt) return <main>Baggage saved · {receipt.join(", ") || "No bags"}</main>;
  return (
    <main>
      <form onSubmit={submit}>
        <fieldset>
          <legend>Who needs a bag?</legend>
          {["Asha", "Sam"].map((name) => (
            <Checkbox
              key={name}
              label={name}
              description="One 15 kg bag · ₹1,200"
              checked={selected.includes(name)}
              disabled={state === "saving"}
              onChange={() => setSelected((names) => names.includes(name)
                ? names.filter((n) => n !== name) : [...names, name])}
            />
          ))}
        </fieldset>
        <a href="/baggage-policy" target="_blank" rel="noopener">Baggage policy (opens in a new tab)</a>
        <p>Total ₹{(selected.length * 1200).toLocaleString("en-IN")}</p>
        {state === "failed" && <p role="alert">Baggage could not be saved. Try again.</p>}
        <Button type="submit" isLoading={state === "saving"} label={state === "failed" ? "Retry" : "Continue"} />
      </form>
    </main>
  );
}
