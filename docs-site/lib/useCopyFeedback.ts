import { useEffect, useRef, useState } from "react";

/** Reset and newer writes supersede both the pending write and its expiry. */
export function useCopyNotice(duration: number) {
  const [notice, setNotice] = useState("");
  const request = useRef(0);
  const timer = useRef<number>(undefined);
  useEffect(() => () => {
    request.current++;
    window.clearTimeout(timer.current);
  }, []);
  function clear() {
    request.current++;
    window.clearTimeout(timer.current);
    setNotice("");
  }
  async function copy(value: string) {
    const id = ++request.current;
    try {
      await navigator.clipboard.writeText(value);
      if (request.current !== id) return;
      window.clearTimeout(timer.current);
      setNotice("Copied");
      timer.current = window.setTimeout(() => setNotice(""), duration);
    } catch {
      if (request.current !== id) return;
      window.clearTimeout(timer.current);
      setNotice(value);
    }
  }
  return { notice, copy, clear };
}

/** Each successful write gets a full interval, even for the same value. */
export function useCopyFeedback(value: string) {
  const [receipt, setReceipt] = useState<{ value: string } | null>(null);
  if (receipt && receipt.value !== value) setReceipt(null);
  useEffect(() => {
    if (!receipt) return;
    const timer = window.setTimeout(() => setReceipt(null), 1400);
    return () => window.clearTimeout(timer);
  }, [receipt]);
  return { copied: !!receipt, confirm: () => setReceipt({ value }) };
}
