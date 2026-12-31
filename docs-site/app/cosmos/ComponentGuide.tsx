import { useState, type ReactNode } from "react";
import type { BrandData } from "@/lib/types";
import { directory, type ComponentName } from "./directory";
import { BrandPicker } from "./FoundationControls";
import { GuideTabs } from "./GuideTabs";
import "./component-guide.css";

type ComponentGuideProps = {
  topic: ComponentName;
  guidelines: ReactNode;
  accessibility: ReactNode;
  config: string;
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
  overview: ReactNode;
  tokens: ReactNode;
  usage: string;
  interaction: string;
};

export function ComponentGuide({
  topic,
  guidelines,
  accessibility,
  config,
  brand,
  onBrand,
  overview,
  tokens,
  usage,
  interaction,
}: ComponentGuideProps) {
  const title = directory[topic].title;
  const prefix = topic + "-guide";
  const params = new URLSearchParams(config);
  const tab = params.get("tab");
  // Keep filters and expanded rows when readers return to the Tokens tab.
  const [visitedTokens, setVisitedTokens] = useState(tab === "tokens");
  if (tab === "tokens" && !visitedTokens) setVisitedTokens(true);
  const tabs = [
    { name: "Overview", content: overview },
    {
      name: "Guidelines",
      heading: "Usage guidelines",
      intro: usage,
      content: guidelines,
      reading: true,
    },
    {
      name: "Accessibility",
      heading: "Accessibility",
      intro: interaction,
      content: accessibility,
      reading: true,
    },
    {
      name: "Tokens",
      heading: "Tokens",
      intro: `Values reflect ${brand.name}. Open a token to see where its value comes from or copy it for your platform.`,
      content: visitedTokens && tokens,
    },
  ];
  const active = Math.max(
    0,
    tabs.findIndex(({ name }) => name.toLowerCase() === tab),
  );

  function select(index: number) {
    if (index === active) return;
    if (index === 0) params.delete("tab");
    else params.set("tab", tabs[index].name.toLowerCase());
    history.replaceState(
      history.state,
      "",
      "#" + topic + (params.size ? "?" + params : ""),
    );
    window.dispatchEvent(new Event("cosmos:filter"));
  }

  return (
    <>
      <div className="bi-sections">
        <GuideTabs
          prefix={prefix}
          label={title + " documentation"}
          className="bi-tabs relative flex w-max"
          results={tabs}
          active={active}
          setActive={select}
        />
      </div>
      {tabs.map(({ name, heading, intro, reading, content }, index) => (
        <div
          key={name}
          id={prefix + "-panel-" + index}
          role="tabpanel"
          aria-labelledby={prefix + "-" + index}
          tabIndex={0}
          className="bi-panel"
          hidden={index !== active}
        >
          {heading && index === active && (
            <div className="bi-tools bi-intro" data-tab={name.toLowerCase()}>
              <h2 className="font-semibold text-site-3xl leading-[1.5] tracking-normal">
                {heading}
              </h2>
              <p>{intro}</p>
              <BrandPicker
                label={title + " brand"}
                brand={brand}
                onBrand={onBrand}
              />
            </div>
          )}
          {reading ? (
            <div className="bi-reading" data-brand={brand.id}>
              {index === active && content}
            </div>
          ) : (
            content
          )}
        </div>
      ))}
    </>
  );
}
