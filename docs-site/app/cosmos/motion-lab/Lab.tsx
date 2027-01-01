"use client";
import Link from "next/link";
import { useInputMethod } from "@/lib/useInputMethod";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronDown,
  Columns3,
  Download,
  FolderOpen,
  List,
  MousePointerClick,
  ToggleLeft,
  Upload,
  X,
  Trash2,
} from "lucide-react";
import { SymbolMark } from "../Specimens";
import { useReducedMotion } from "../useReducedMotion";
import { Stage } from "./Stage";
import { Inspector } from "./Inspector";
import {
  brands,
  pilots,
  pilotIds,
  readPreset,
  workspace,
  type Brand,
  type Comparison,
  type Pilot,
  type Preset,
  type Treatment,
} from "./motion";
import "dialkit/styles.css";
import "./lab.css";
import "./preview.css";

const icons = {
  button: MousePointerClick,
  switch: ToggleLeft,
  segmented: Columns3,
  menu: List,
};
const storage = "cosmos.motion-lab.v1";
const emptySubscribe = () => () => {};
const browser = () => true;
const server = () => false;
const onlyComparison = ({
  component,
  versions,
  scenario,
  wide,
}: Preset): Comparison => ({
  component,
  versions,
  scenario,
  wide,
});

// A damaged draft or saved preset must not invalidate its neighbours.
function storedPreset(entry: unknown) {
  try {
    return readPreset(entry);
  } catch {
    return null;
  }
}

function storedPresets(entries: unknown): Preset[] {
  return Array.isArray(entries) ? entries.map(storedPreset).filter((p) => p !== null) : [];
}

function initial(restore: boolean) {
  const state = {
    work: workspace(),
    pilot: "button" as Pilot,
    brand: "mmt" as Brand,
    reduced: false,
    index: 0,
    saved: [] as Preset[],
    readFailed: false,
  };
  if (!restore) return state;
  let stored;
  try {
    stored = localStorage.getItem(storage);
  } catch {
    return { ...state, readFailed: true };
  }
  if (!stored) return state;
  let data;
  try {
    data = JSON.parse(stored);
  } catch {
    return state;
  }
  state.saved = storedPresets(data?.saved);
  for (const entry of storedPresets(data?.work))
    state.work[entry.component] = onlyComparison(entry);
  const last = storedPreset(data?.current);
  if (last) {
    state.work[last.component] = onlyComparison(last);
    state.pilot = last.component;
    state.brand = last.brand;
    state.reduced = last.reducedMotion;
    state.index = last.selected;
  }
  return state;
}

function download(p: Preset) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(p, null, 2) + "\n"], { type: "application/json" }),
  );
  link.href = url;
  link.download =
    "cosmos-" +
    p.component +
    "-" +
    p.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40) +
    ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Lab() {
  const mounted = useSyncExternalStore(emptySubscribe, browser, server);
  return <Workspace key={String(mounted)} restore={mounted} />;
}
function Workspace({ restore }: { restore: boolean }) {
  const [state, set] = useState(() => initial(restore));
  const initialState = useRef(state);
  const { pilot, index, brand, work, saved, reduced } = state;
  const surface = useInputMethod<HTMLElement>();
  const [notice, setNotice] = useState<{ message: string; visible: boolean }>();
  function notify(message: string) {
    setNotice({ message, visible: true });
  }
  const [storageError, setStorageError] = useState(state.readFailed);
  const [revision, bump] = useState(0);
  const [dialog, show] = useState<"save" | "remove" | "library" | null>(null);
  const [removeIndex, setRemoveIndex] = useState(0);
  const [name, setName] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const system = useReducedMotion();
  const current = work[pilot];
  const patch = (data: Partial<typeof state>) =>
    set((prev) => ({ ...prev, ...data }));
  const edit = (c: Partial<Comparison>, i = index) =>
    set((prev) => ({
      ...prev,
      index: i,
      work: { ...prev.work, [pilot]: { ...prev.work[pilot], ...c } },
    }));
  const change = (v: Treatment) =>
    edit({
      versions: current.versions.map((item, i) => (i === index ? v : item)),
    });
  const preset = (title: string): Preset => ({
    ...current,
    name: title,
    selected: index,
    format: "cosmos-motion",
    version: 1,
    brand,
    reducedMotion: reduced,
    fallback: "instant",
  });
  useEffect(() => {
    // Only edits should write to storage, especially after a failed restore.
    if (!restore || state.readFailed || state === initialState.current) return;
    const drafts = Object.values(state.work).map((c) => ({
      ...c,
      format: "cosmos-motion",
      name: pilots[c.component].title,
      version: 1,
      brand: state.brand,
      reducedMotion: state.reduced,
      fallback: "instant",
      selected: c.component === state.pilot ? state.index : 0,
    }));
    try {
      localStorage.setItem(
        storage,
        JSON.stringify({
          work: drafts,
          current: drafts.find((c) => c.component === state.pilot),
          saved: state.saved,
        }),
      );
    } catch {
      queueMicrotask(() => setStorageError(true));
    }
  }, [state, restore]);
  useEffect(() => {
    if (!notice?.visible) return;
    const id = setTimeout(() => setNotice({ ...notice, visible: false }), 3200);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (!dialog) return;
    const el = modal.current!;
    el.showModal();
    el.querySelector("input")?.select();
    return () => el.close();
  }, [dialog]);
  function load(p: Preset) {
    patch({
      pilot: p.component,
      brand: p.brand,
      reduced: p.reducedMotion,
      index: p.selected,
      work: { ...work, [p.component]: onlyComparison(p) },
    });
    bump((x) => x + 1);
    show(null);
    notify("Loaded " + p.name);
  }
  const library = saved.map((p, i) => (
    <div className="ml-saved flex items-center rounded-[8px] pr-[4px]" key={i}>
      <button onClick={() => load(p)} title={p.name}>
        <Bookmark />
        <span>
          {p.name}
          <small>{pilots[p.component].title}</small>
        </span>
      </button>
      <button
        className="ml-icon"
        title="Delete preset"
        aria-label={"Delete " + p.name}
        onClick={() => {
          setRemoveIndex(i);
          show("remove");
        }}
      >
        <Trash2 />
      </button>
    </div>
  ));
  const duplicate = saved.some((p) => p.name === name.trim());
  const version = current.versions[index];
  return (
    <main
      className="ml"
      ref={surface}
      data-reduced={system || reduced}
      aria-label="Cosmos Motion Lab"
    >
      <header className="ml-top flex items-center py-0 px-(--pad) gap-[4px] border-b border-b-(--line)">
        <Link
          prefetch={false}
          href="/cosmos"
          className="ml-logo"
          aria-label="Cosmos guide"
        >
          <SymbolMark />
          <span>Cosmos</span>
        </Link>
        <span className="ml-slash font-light my-0 mx-[10px] text-(--color-neutral-300) text-[22px]">
          /
        </span>
        <h1>Motion Lab</h1>
        <span className="ml-spacer flex-1" />
        <label className="ml-choice ml-brand">
          <span data-brand={brand} />
          {brands[brand]}
          <ChevronDown />
          <select
            aria-label="Brand"
            value={brand}
            onChange={(e) => patch({ brand: e.target.value as Brand })}
          >
            {Object.entries(brands).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="ml-separator w-px h-[20px] my-0 mx-[10px] bg-(--line)" />
        <input
          type="file"
          accept=".json,application/json"
          hidden
          ref={file}
          aria-label="Preset file"
          onChange={async (e) => {
            const picked = e.target.files?.[0];
            e.target.value = "";
            if (!picked) return;
            try {
              if (picked.size > 32768) throw Error();
              load(readPreset(JSON.parse(await picked.text())));
            } catch {
              notify(
                "Couldn’t load this file. Choose a Motion Lab v1 JSON preset.",
              );
            }
          }}
        />
        <button
          className="ml-tool"
          title="Import JSON"
          aria-label="Import JSON"
          onClick={() => file.current?.click()}
        >
          <Upload />
          <span>Import</span>
        </button>
        <button
          className="ml-tool"
          title="Export JSON"
          aria-label="Export JSON"
          onClick={() =>
            download(
              preset((pilots[pilot].title + " " + version.name).slice(0, 40)),
            )
          }
        >
          <Download />
          <span>Export</span>
        </button>
        <button
          className="ml-primary"
          aria-label="Save preset"
          onClick={() => {
            setName(pilots[pilot].title + " " + (saved.length + 1));
            show("save");
          }}
        >
          <BookmarkPlus />
          <span>Save preset</span>
        </button>
      </header>
      <nav
        className="ml-left border-r border-r-(--line) flex flex-col min-h-0 pt-[26px] px-[12px] pb-[12px] gap-[12px]"
        aria-label="Components and presets"
      >
        <h3>Components</h3>
        <div className="ml-pilots grid gap-[3px]">
          {pilotIds.map((id) => {
            const Icon = icons[id];
            return (
              <button
                key={id}
                aria-current={pilot === id ? "page" : undefined}
                onClick={() => {
                  if (pilot !== id) patch({ pilot: id, index: 0 });
                }}
              >
                <Icon />
                <span>{pilots[id].title}</span>
              </button>
            );
          })}
        </div>
        <button
          className="ml-icon ml-library"
          title="Saved presets"
          aria-label="Saved presets"
          onClick={() => show("library")}
        >
          <FolderOpen />
        </button>
        <div className="ml-presets border-t border-t-(--line) pt-[24px] mt-[12px] min-h-0 flex-1 overflow-auto">
          <h3>Saved presets</h3>
          {library.length ? (
            library
          ) : (
            <div className="ml-empty flex items-start gap-[9px] text-(--muted) py-[5px] px-[12px] text-[13px] leading-[1.55]">
              <Bookmark />
              Save a comparison to revisit it here.
            </div>
          )}
        </div>
        <Link prefetch={false} href="/cosmos#Components" className="ml-guide">
          Component guide <ArrowUpRight />
        </Link>
      </nav>
      <Stage
        key={pilot + revision}
        comparison={current}
        brand={brand}
        reduced={system || reduced}
        index={index}
        edit={edit}
        select={(index) => patch({ index })}
        add={() =>
          edit(
            {
              versions: [
                current.versions[0],
                { ...current.versions[0], name: "Version B" },
              ],
            },
            1,
          )
        }
        remove={() => edit({ versions: [current.versions[0]] }, 0)}
      />
      <Inspector
        key={pilot + "-" + index + "-" + revision}
        comparison={current}
        index={index}
        system={system}
        reduce={reduced}
        setReduce={(reduced) => patch({ reduced })}
        wide={(wide) => edit({ wide })}
        change={change}
      />
      {storageError && (
        <div
          className="ml-warning fixed left-1/2 z-1100 max-w-[90vw] w-max pointer-events-none block py-[10px] px-[16px] rounded-[10px] bg-(--ink) text-(--paper) text-[13px] wrap-anywhere bottom-[78px]"
          role="alert"
        >
          Local storage is unavailable. Export a JSON copy to keep your
          settings.
        </div>
      )}
      <div
        className="ml-notice fixed bottom-[24px] left-1/2 z-1100 max-w-[90vw] w-max pointer-events-none"
        role="status"
      >
        {notice && <span aria-hidden={!notice.visible}>{notice.message}</span>}
      </div>
      {dialog && (
        <dialog
          ref={modal}
          className="ml-modal text-(--ink) bg-(--paper) w-[min(390px,92vw)] max-h-[85dvh] rounded-[16px] p-[22px] m-auto"
          aria-labelledby="ml-modal-name"
          onCancel={() => show(null)}
        >
          <div className="ml-row flex items-center gap-[8px] justify-between">
            <h2 className="text-[17px]" id="ml-modal-name">
              {dialog === "save"
                ? "Save preset"
                : dialog === "remove"
                  ? "Delete preset?"
                  : "Saved presets"}
            </h2>
            <button
              className="ml-icon"
              aria-label="Close dialog"
              onClick={() => show(null)}
            >
              <X />
            </button>
          </div>
          {dialog === "library" ? (
            library.length ? (
              library
            ) : (
              <p className="text-[12px] leading-[1.55] text-(--muted) mt-[10px]">
                No saved presets yet.
              </p>
            )
          ) : dialog === "remove" ? (
            <>
              <p className="text-[12px] leading-[1.55] text-(--muted) mt-[10px]">
                Remove “{saved[removeIndex].name}” from this browser?
              </p>
              <div className="ml-actions flex items-center gap-[8px] justify-end mt-[24px]">
                <button className="ml-tool" onClick={() => show(null)}>
                  Cancel
                </button>
                <button
                  className="ml-primary"
                  onClick={() => {
                    patch({ saved: saved.filter((_, i) => i !== removeIndex) });
                    show(null);
                    notify("Preset deleted");
                  }}
                >
                  Delete
                </button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || duplicate) return;
                patch({ saved: [preset(name.trim()), ...saved] });
                show(null);
                notify("Preset saved");
              }}
            >
              <label className="text-[13px] font-medium">
                Preset name
                <input
                  className="block w-full h-[40px] py-0 px-[12px] border border-(--line) rounded-[8px] mt-[7px]"
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
              <p className="text-[12px] leading-[1.55] text-(--muted) mt-[10px]">
                {duplicate
                  ? "That name is already in use."
                  : storageError
                    ? "Only available until you leave. Export a copy."
                    : "Saved in this browser. Export JSON to open on another device."}
              </p>
              <div className="ml-actions flex items-center gap-[8px] justify-end mt-[24px]">
                <button
                  type="button"
                  className="ml-tool"
                  onClick={() => show(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ml-primary"
                  disabled={!name.trim() || duplicate}
                >
                  <Check />
                  Save preset
                </button>
              </div>
            </form>
          )}
        </dialog>
      )}
    </main>
  );
}
