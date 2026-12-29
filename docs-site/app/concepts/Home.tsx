"use client";
import { CommandDialog } from "@/components/ui/command";
import { useInputMethod } from "@/lib/useInputMethod";
import { useCopyNotice } from "@/lib/useCopyFeedback";
import {
  NavigationMenu,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Moon,
  Pause,
  Play,
  Search,
  Sun,
  X,
} from "lucide-react";
import { Button } from "../../../storybook/src/components/Button/Button";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { Brand, SceneProps } from "./concepts";
import { concepts } from "./concepts";
import { Landscape } from "./Landscape";
import { Covers, Mark } from "./Art";

const Globe = dynamic(() => import("./Globe"));
const Objects = dynamic(() => import("./Objects"));
const sections = [
  "Get started",
  "Foundations",
  "Tokens",
  "Components",
  "Resources",
];
const links = ["#start", "#library", "#tokens", "#components", "#resources"];
const topics = [
  ["Colour palettes", "/#primitive-palettes"],
  ["Semantic colour roles", "/#semantic-colors"],
  ["Colour contrast", "/#contrast"],
  ["Typography", "/#type-headline"],
  ["Spacing", "/#spacing"],
  ["Corner radius", "/#radius"],
  ["Token reference", "/"],
];
const intro =
  "Cosmos is MakeMyTrip’s design system for building consistent travel experiences across brands and platforms.";

function Hero({ id, night, still }: { id: number } & SceneProps) {
  const props = { night, still };
  return (
    <section
      className="hero relative pt-[clamp(3rem,6.6vw,8rem)] px-(--inset) pb-[clamp(4rem,7.5vw,10rem)] bg-(--intro)"
      id="start"
    >
      <div className="hero-copy relative z-1 w-fit">
        <h1>
          {
            [
              <>
                Designed
                <br />
                for every
                <br />
                journey.
              </>,
              <>
                One system.
                <br />A world of
                <br />
                experiences.
              </>,
              <>
                A universe of
                <br />
                travel experiences.
              </>,
            ][id]
          }
        </h1>
        <p>{intro}</p>
        <a
          href="#library"
          className="action inline-flex gap-[1.3rem] items-center mt-8 rounded-[5rem] py-[1.1rem] px-[1.55rem] bg-(--ink) text-(--paper) text-site-lg font-[550]"
        >
          Explore Cosmos <ArrowDown size={19} />
        </a>
      </div>
      {id === 0 ? (
        <Globe {...props} />
      ) : id === 1 ? (
        <Objects {...props} />
      ) : (
        <Landscape {...props} />
      )}
    </section>
  );
}

function Lab({ brands }: { brands: Brand[] }) {
  const [chosen, choose] = useState(0);
  const { notice, copy, clear } = useCopyNotice(1600);
  const brand = brands[chosen];
  const manual = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (manual.current && document.activeElement === document.body)
      manual.current.select();
  }, [notice]);
  return (
    <section id="tokens" className="lab">
      <div>
        <h2>
          One role.
          <br />
          Three brands.
        </h2>
        <p>
          See how the primary button gets its colour. Switch brands to trace the
          same role back to a different primitive.
        </p>
        <div className="brand-switch flex items-center mt-8 p-[0.28rem] w-fit max-w-full rounded-[5rem] bg-(--surface)">
          {brands.map((b, i) => (
            <button
              key={b.name}
              aria-pressed={i === chosen}
              onClick={() => {
                choose(i);
                clear();
              }}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>
      <div className="chain" aria-live="polite">
        <div
          className="paint h-[clamp(12rem,20vw,24rem)] rounded-[1.5rem] grid place-items-center"
          style={{ backgroundColor: brand.value }}
        >
          {notice === brand.value ? (
            <input
              aria-label="Copy colour manually"
              readOnly
              ref={manual}
              value={brand.value}
              onFocus={(event) => event.target.select()}
            />
          ) : (
            <button title="Copy colour" onClick={() => copy(brand.value)}>
              {notice ? <Check /> : <Copy />}
              {notice || brand.value}
            </button>
          )}
        </div>
        {brand.chain.map((path, i) => (
          <div
            className="chain-row flex justify-between gap-[0.4rem] border-b border-b-(--rule) py-site-md px-0 items-center"
            key={i}
          >
            <span>{["Primitive", "Semantic", "Component"][i]}</span>
            <code>{path}</code>
          </div>
        ))}
      </div>
    </section>
  );
}

function ComponentDemo() {
  const [variant, set] = useState(0);
  const [selected, select] = useState(false);
  return (
    <section id="components" className="demo">
      <div>
        <h2>Buttons in context.</h2>
        <p>
          Use a primary button for the main action. Choose secondary for an
          alternative, or tertiary for a supporting task.
        </p>
        <div className="brand-switch flex items-center mt-8 p-[0.28rem] w-fit max-w-full rounded-[5rem] bg-(--surface)">
          {["Primary", "Secondary", "Tertiary"].map((x, i) => (
            <button
              aria-pressed={i === variant}
              key={x}
              onClick={() => {
                set(i);
                select(false);
              }}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="button-stage h-[clamp(12rem,20vw,24rem)] rounded-[1.5rem] grid place-items-center bg-(--color-blue-50)">
        <Button
          size="large"
          hierarchy={(["primary", "secondary", "tertiary"] as const)[variant]}
          aria-pressed={selected}
          onClick={() => select(!selected)}
          label={
            selected
              ? ["Trip saved", "Trip duplicated", "Offer applied"][variant]
              : ["Save trip", "Duplicate trip", "Apply offer"][variant]
          }
          trailingIcon={selected ? "check" : undefined}
        />
      </div>
    </section>
  );
}

export default function Home({
  id,
  brands,
  count,
}: {
  id: number;
  brands: Brand[];
  count: number;
}) {
  const surface = useInputMethod();
  const [night, theme] = useState(false);
  const [still, pause] = useState(true);
  const [arrive, setArrive] = useState(true);
  const [query, search] = useState("");
  const [menu, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  useLayoutEffect(() => {
    if (menu && surface.current?.dataset.input === "keyboard")
      surface.current.querySelector<HTMLAnchorElement>("nav a")?.focus();
  }, [menu, surface]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function load() {
      theme(localStorage.cxNight === "true");
      const paused = reduced.matches || localStorage.cxPause === "true";
      // Once dismissed, the entrance must not restart on Play.
      if (paused) setArrive(false);
      pause(paused);
    }
    function message(e: MessageEvent) {
      if (
        e.origin === location.origin &&
        e.source === parent &&
        e.data === "theme"
      )
        changeTheme();
    }
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog:modal")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (trigger.current?.getAttribute("aria-expanded") === "true") {
          trigger.current.focus({ preventScroll: true });
          toggle(false);
        }
        setSearchOpen(true);
      }
      if (e.key === "Escape" && trigger.current?.getAttribute("aria-expanded") === "true") {
        toggle(false);
        trigger.current.focus({ preventScroll: true });
      }
    }
    load();
    reduced.addEventListener("change", load);
    window.addEventListener("keydown", key);
    window.addEventListener("message", message);
    return () => {
      reduced.removeEventListener("change", load);
      window.removeEventListener("keydown", key);
      window.removeEventListener("message", message);
    };
  }, []);
  function changeTheme() {
    localStorage.cxNight = String(localStorage.cxNight !== "true");
    theme(localStorage.cxNight === "true");
  }
  const results = [
    ...sections.map((name, i) => [name, links[i]]),
    ...topics,
  ].filter(([label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div
      ref={surface}
      data-arrive={(!still && arrive) || undefined}
      className={
        "site concept-" +
        id +
        (night ? " night" : "") +
        (still ? " paused" : "")
      }
    >
      <a
        className="skip fixed -top-32 z-10 bg-(--paper) p-site-md"
        href="#start"
      >
        Skip to content
      </a>
      <header>
        <a
          className="wordmark flex items-center gap-[0.48rem]"
          href="#start"
          aria-label="Cosmos by MakeMyTrip"
        >
          <Mark id={id} />
          <strong>Cosmos</strong>
          <span>by MakeMyTrip</span>
        </a>
        <NavigationMenu id="concept-links" className={menu ? "opened" : ""}>
          {sections.map((label, i) => (
            <NavigationMenuLink
              key={label}
              href={links[i]}
              onClick={() => toggle(false)}
            >
              {label}
            </NavigationMenuLink>
          ))}
        </NavigationMenu>
        <div className="tools flex items-center justify-center">
          <button
            title="Search Cosmos (⌘K)"
            onClick={() => {
              toggle(false);
              setSearchOpen(true);
            }}
          >
            <Search />
          </button>
          <button
            title={night ? "Day theme" : "Night theme"}
            onClick={changeTheme}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          <button
            title={still ? "Play motion" : "Pause motion"}
            onClick={() => {
              localStorage.cxPause = String(!still);
              setArrive(false);
              pause(!still);
            }}
          >
            {still ? <Play /> : <Pause />}
          </button>
          <button
            className="menu-btn"
            ref={trigger}
            aria-controls="concept-links"
            title="Navigation"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <Hero id={id} night={night} still={still} />
        <section id="library" className="library">
          <h2>Explore the system.</h2>
          <div className="covers grid grid-cols-[repeat(3,1fr)] gap-[1.6rem] mt-12">
            {["Foundations", "Tokens", "Components"].map((label, i) => (
              <a
                href={["/#primitive-palettes", "#tokens", "#components"][i]}
                target={i === 0 ? "_top" : undefined}
                key={label}
              >
                <Covers id={i} />
                <strong>
                  {label}
                  <ArrowUpRight />
                </strong>
                <span>
                  {
                    [
                      "Colour, type and spacing",
                      count.toLocaleString("en-US") + " design decisions",
                      "Variants and usage",
                    ][i]
                  }
                </span>
              </a>
            ))}
          </div>
        </section>
        <Lab brands={brands} />
        <ComponentDemo />
      </main>
      <footer id="resources">
        <b>Resources</b>
        <Link href="/" prefetch={false} target="_top">
          Token reference <ArrowUpRight />
        </Link>
        <Link href="/#contrast" prefetch={false} target="_top">
          Contrast checks <ArrowUpRight />
        </Link>
        <a
          href={"/concepts/" + concepts[(id + 1) % 3].slug}
          onClick={(e) => {
            if (
              window.name === "cosmos-review" &&
              parent !== window &&
              !e.metaKey &&
              !e.ctrlKey
            ) {
              e.preventDefault();
              parent.postMessage("next-concept", location.origin);
            }
          }}
        >
          Next concept <ArrowRight />
        </a>
      </footer>
      <CommandDialog
        open={searchOpen}
        onOpenChange={(next) => {
          setSearchOpen(next);
          if (!next) search("");
        }}
        title="Search Cosmos"
        placeholder="Search sections and guides"
        query={query}
        onQueryChange={search}
        results={results.map(([label, href]) => ({
          label,
          href,
          target: href.startsWith("/") ? "_top" : undefined,
        }))}
      />
    </div>
  );
}
