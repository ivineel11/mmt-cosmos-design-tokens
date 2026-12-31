import { memo } from "react";
import type { BrandData } from "@/lib/types";
import { Badge } from "../../../storybook/src/components/Badge/Badge";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Checkbox } from "../../../storybook/src/components/Checkbox/Checkbox";
import { Chip } from "../../../storybook/src/components/Chip/Chip";
import { ChipVertical } from "../../../storybook/src/components/Chip/ChipVertical";
import photo from "../../../storybook/src/components/Chip/sample-photo.jpg";
import {
  Icon,
  type IconName,
} from "../../../storybook/src/components/Icon/Icon";
import { Input as ProductInput } from "../../../storybook/src/components/Input/Input";
import { List, ListItem } from "../../../storybook/src/components/List/List";
import menu from "../../../storybook/src/components/Menu/Menu.module.css";
import { PhoneInput } from "../../../storybook/src/components/PhoneInput/PhoneInput";
import { Radio } from "../../../storybook/src/components/Radio/Radio";
import { SegmentedControl } from "../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Slider } from "../../../storybook/src/components/Slider/Slider";
import { Snackbar } from "../../../storybook/src/components/Snackbar/Snackbar";
import { Switch } from "../../../storybook/src/components/Switch/Switch";
import { Tabs } from "../../../storybook/src/components/Tabs/Tabs";
import { TooltipBubble } from "../../../storybook/src/components/Tooltip/Tooltip";

// Menu normally portals to the document body and moves focus. The inert
// specimen uses its actual panel and item styles in the card instead.
export function MenuSample({
  variant,
  shortest = false,
  both = false,
}: {
  variant: string;
  shortest?: boolean;
  both?: boolean;
}) {
  const lines: [string, IconName?, IconName?][] =
    variant === "sort"
      ? [
          ["Lowest fare", undefined, shortest ? undefined : "check"],
          [
            "Shortest flight",
            undefined,
            shortest || both ? "check" : undefined,
          ],
        ]
      : variant === "nested"
        ? [
            ["Save trip", "bookmark"],
            ["Share trip", "share", "chevron-right"],
          ]
        : [
            ["Save trip", "bookmark"],
            ["Edit trip", "edit"],
          ];
  return (
    <div className={menu.panel + " bi-menu"} data-density="compact">
      {lines.map(([label, icon, trail]) => (
        <div key={label} className={menu.item}>
          {icon && (
            <Icon
              name={icon}
              size="var(--menu-leading-icon-size-compact)"
              className={menu.icon}
            />
          )}
          <span className={menu.main}>
            <span className={menu.text}>
              <span className={menu.label}>{label}</span>
            </span>
            {trail && (
              <Icon
                name={trail}
                size="var(--menu-trailing-icon-size-compact)"
                className={trail === "check" ? menu.check : menu.chevron}
              />
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

const labels = {
  primary: "Search flights",
  secondary: "Edit dates",
  tertiary: "Apply coupon",
  text: "Skip",
};

function sample(topic: string, variant: string) {
  switch (topic) {
    case "badge":
      return variant === "text" ? (
        <Badge type="text" intent="success" emphasis="subtle" label="New" />
      ) : (
        <span className="bi-badge">
          <Icon name="bell" size="1.5rem" />
          <Badge
            size="small"
            type={variant === "dot" ? "dot" : "count"}
            count={3}
          />
        </span>
      );
    case "chip-vertical":
      return (
        <ChipVertical
          leading={variant as "icon" | "image" | "none"}
          icon="flight"
          image={photo.src}
          label={
            variant === "image"
              ? "Goa"
              : variant === "icon"
                ? "Flights"
                : "Economy"
          }
          secondaryText={variant === "none" ? "₹5,200" : undefined}
          selectionRole="toggle"
        />
      );
    case "phone-input":
      return (
        <PhoneInput
          label="Mobile"
          defaultValue={variant === "populated" ? "9876543210" : undefined}
        />
      );
    case "list":
      return (
        <div className="bi-example-wide">
          <List
            aria-label="Your trip"
            variant={variant === "grouped" ? "grouped" : "plain"}
          >
            <ListItem
              title="Flights"
              leading={{ type: "icon", icon: "flight" }}
              trailing={{ type: "chevron" }}
            />
            <ListItem
              title="Hotels"
              leading={{ type: "icon", icon: "hotel" }}
              trailing={{ type: "chevron" }}
            />
          </List>
        </div>
      );
    case "menu":
      return <MenuSample variant={variant} />;
    case "segmented-control":
      return (
        <div className="bi-example-wide">
          <SegmentedControl
            aria-label="View"
            thumbStyle={variant as "neutral" | "brand" | "tinted"}
            items={[
              { id: "list", label: "List" },
              { id: "map", label: "Map" },
            ]}
          />
        </div>
      );
    case "slider":
      return (
        <div className="bi-example-wide">
          <Slider
            label={variant === "range" ? "Price range" : "Max fare"}
            max={10000}
            defaultValue={variant === "range" ? [2500, 7500] : 6000}
            showTooltip={false}
            formatValue={(n) => "₹" + n.toLocaleString("en-IN")}
          />
        </div>
      );
    case "switch":
      return (
        <Switch
          aria-label="Price alerts"
          size={variant === "small" ? "small" : "medium"}
          defaultChecked
        />
      );
    case "tab":
      return (
        <div className="bi-example-wide">
          <Tabs
            aria-label="Bookings"
            type={variant === "primary" ? "primary" : "secondary"}
            items={[
              { id: "flights", label: "Flights", icon: "flight" },
              { id: "hotels", label: "Hotels", icon: "hotel" },
            ]}
          />
        </div>
      );
    case "tooltip":
      return variant === "plain" ? (
        <TooltipBubble label="One cabin bag" />
      ) : (
        <TooltipBubble
          type="rich"
          title="Cabin baggage"
          message="One bag up to 7 kg."
          primaryAction={{ label: "Got it" }}
        />
      );
    case "checkbox":
      return (
        <Checkbox
          label="Select all"
          defaultChecked={variant === "checked"}
          indeterminate={variant === "indeterminate"}
        />
      );
    case "radio":
      return (
        <Radio
          name={"sample-" + variant}
          size={variant as "small" | "medium" | "large"}
          label="Standard"
          defaultChecked
        />
      );
    case "chip":
      return (
        <Chip
          label="Non-stop"
          leadingIcon="flight"
          defaultSelected={variant === "removable"}
          onRemove={variant === "removable" ? () => {} : undefined}
        />
      );
    case "input":
      return (
        <ProductInput
          label="Destination"
          defaultValue={variant === "populated" ? "Goa" : undefined}
        />
      );
    case "snackbar":
      return (
        <Snackbar
          message="Trip saved"
          appearance={variant as "inverse" | "tinted"}
          intent="success"
        />
      );
    default: {
      const kind = variant as keyof typeof labels;
      return <Button hierarchy={kind} label={labels[kind]} />;
    }
  }
}

export const VariantSample = memo(function VariantSample({
  topic,
  variant,
  brand,
}: {
  topic: string;
  variant: string;
  brand: BrandData;
}) {
  return (
    <div
      className="bi-sample grid grid-cols-1 place-items-center border border-site-border rounded-site-md bg-(--color-neutral-50) min-h-30 scheme-light"
      aria-hidden
      inert
      data-brand={brand.id}
      data-variant={variant}
    >
      {sample(topic, variant)}
    </div>
  );
});
