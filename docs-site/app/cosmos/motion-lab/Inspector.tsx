import { EasingVisualization, Slider } from "dialkit";
import {
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Pencil,
  Copy,
  Check,
  Accessibility,
} from "lucide-react";
import { useState } from "react";
import { useCopyFeedback } from "@/lib/useCopyFeedback";
import {
  curves,
  defaults,
  pilots,
  type Comparison,
  type Treatment,
  type Curve,
} from "./motion";

export function Inspector({
  comparison,
  index,
  change,
  reduce,
  setReduce,
  system,
  wide,
}: {
  comparison: Comparison;
  index: number;
  change: (v: Treatment) => void;
  reduce: boolean;
  setReduce: (value: boolean) => void;
  system: boolean;
  wide: (value: boolean) => void;
}) {
  const { component: id, versions } = comparison;
  const v = versions[index];
  const [name, setName] = useState<string | null>(null);
  const update = (patch: Partial<Treatment>) => change({ ...v, ...patch });
  const curveName =
    Object.keys(curves).find((k) =>
      curves[k].every((n, i) => n === v.ease[i]),
    ) ?? "Custom";
  const curveText = v.ease.map((x) => Number(x.toFixed(3))).join(", ");
  const { copied, confirm } = useCopyFeedback(curveText);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText("cubic-bezier(" + curveText + ")");
      confirm();
    } catch {
      window.prompt("Copy easing curve", "cubic-bezier(" + curveText + ")");
    }
  };
  function limit(points: Curve) {
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    update({
      ease: [
        clamp(points[0]),
        clamp(points[1]),
        clamp(points[2]),
        clamp(points[3]),
      ],
    });
  }
  return (
    <aside
      className={
        "ml-inspector border-l border-l-(--line) flex flex-col min-w-0 overflow-auto ml-v" +
        (index + 1)
      }
      aria-label="Inspector"
    >
      <div className="ml-panel-title flex items-center border-b border-b-(--line) h-[60px] py-0 px-(--pad) gap-[9px] flex-none">
        <SlidersHorizontal />
        <h2>Inspector</h2>
        <div className="ml-spacer flex-1" />
        <button
          title="Reset parameters"
          aria-label="Reset parameters"
          className="ml-icon"
          onClick={() => change({ ...defaults(id, index), name: v.name })}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="ml-details dialkit-root" data-theme="light">
        <div className="ml-section py-[20px] px-(--pad) border-b border-b-(--line)">
          <label className="ml-rename flex items-center gap-[9px] py-0 px-[12px] h-[38px] rounded-[8px] border border-(--line) mb-[24px] cursor-text">
            <span className="ml-dot size-[8px] bg-(--ml-trace) rounded-full flex-none" />
            <input
              aria-label="Version name"
              maxLength={40}
              value={name ?? v.name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") setName(null);
              }}
              onBlur={() => {
                if (name?.trim()) update({ name: name.trim() });
                setName(null);
              }}
            />
            <Pencil />
          </label>
          <h3>Parameters</h3>
          <div className="ml-sliders grid gap-[8px] mt-[12px]">
            {(id === "button" || id === "menu") && (
              <Slider
                label={id === "button" ? "Press depth" : "Expansion"}
                value={v.depthPercent}
                min={0}
                max={id === "menu" ? 10 : 5}
                step={0.1}
                unit="%"
                onChange={(depthPercent) => update({ depthPercent })}
              />
            )}
            <Slider
              label={pilots[id].terms[0]}
              value={v.inMs}
              min={40}
              max={600}
              step={5}
              unit="ms"
              onChange={(inMs) => update({ inMs })}
            />
            <Slider
              label={pilots[id].terms[1]}
              value={v.outMs}
              min={40}
              max={600}
              step={5}
              unit="ms"
              onChange={(outMs) => update({ outMs })}
            />
            {id === "segmented" && (
              <Slider
                label="Bounce after drag"
                value={v.bouncePercent}
                min={0}
                max={12}
                step={1}
                unit="%"
                onChange={(bouncePercent) => update({ bouncePercent })}
              />
            )}
          </div>
          {id === "button" && (
            <label className="ml-option flex items-center gap-[8px] text-[13px] m-0 min-h-[25px] cursor-pointer">
              Full width
              <input
                type="checkbox"
                checked={comparison.wide}
                onChange={(e) => wide(e.target.checked)}
              />
            </label>
          )}
          {id === "segmented" && (
            <p>
              Drag the thumb or replay “Drag & release” to test the landing.
              Taps always settle directly.
            </p>
          )}
          {id === "menu" && (
            <p>Set expansion to zero to compare a fade alone.</p>
          )}
        </div>
        <div className="ml-section ml-ease py-[20px] px-(--pad) border-b border-b-(--line)">
          <div className="ml-row flex items-center gap-[8px] justify-between">
            <h3>Easing</h3>
            <label className="ml-choice">
              {curveName}
              <ChevronDown />
              <select
                aria-label="Easing"
                value={curveName}
                onChange={(e) => update({ ease: curves[e.target.value] })}
              >
                {curveName === "Custom" && <option disabled>Custom</option>}
                {Object.keys(curves).map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </select>
            </label>
          </div>
          <EasingVisualization
            easing={{ type: "easing", duration: v.inMs / 1000, ease: v.ease }}
            onChange={limit}
          />
          <div className="ml-coordinates flex items-center gap-[8px] justify-between mt-[4px] -mb-[8px]">
            <code>{curveText}</code>
            <button
              className="ml-icon"
              aria-label={copied ? "Copied" : "Copy CSS easing"}
              title="Copy CSS easing"
              onClick={copy}
            >
              {copied ? <Check /> : <Copy />}
            </button>
          </div>
        </div>
        <div className="ml-section py-[20px] px-(--pad) border-b border-b-(--line)">
          <label className="ml-option flex items-center gap-[8px] text-[13px] m-0 min-h-[25px] cursor-pointer">
            <Accessibility />
            Reduced motion
            <input
              type="checkbox"
              checked={reduce || system}
              disabled={system}
              onChange={(e) => setReduce(e.target.checked)}
            />
          </label>
          {system && <p>Your device has reduced motion enabled.</p>}
        </div>
      </div>
      <a
        className="ml-powered flex gap-[4px] items-center text-[12px] text-(--muted) py-[20px] px-(--pad)"
        href="https://dialkit.dev/"
        target="_blank"
        rel="noreferrer"
      >
        Powered by{" "}
        <b className="font-semibold text-(--color-neutral-700)">DialKit</b>
      </a>
    </aside>
  );
}
