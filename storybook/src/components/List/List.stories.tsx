import type { Meta, StoryObj } from "@storybook/react-vite";
import { NestedStateLayers } from "../../previews/state-layers/NestedStateLayers";
import { useState } from "react";
import { NavigationStateLayers } from "../../previews/state-layers/NavigationStateLayers";
import photo from "../Chip/sample-photo.jpg";
import { Canvas } from "../storybook-helpers";
import { List, ListItem } from "./List";

const meta = {
  title: "Components/List",
  component: List,
  args: { variant: "plain", density: "comfortable", header: "Section header", dividers: true, selectionMode: "none", children: null },
  argTypes: {
    variant: { control: "inline-radio", options: ["plain", "grouped"] },
    density: { control: "inline-radio", options: ["comfortable", "compact"] },
    selectionMode: { control: false },
    children: { control: false },
  },
  decorators: [(Story, context) => context.parameters.layout === "fullscreen"
    ? <Story />
    : <div style={context.parameters.figmaWidth ? { width: "360px", maxWidth: "100%" } : { width: "var(--spacing-320)" }}><Story /></div>],
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NestedLayers: Story = {
  name: "Under test: nested state layers",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <NestedStateLayers initial="List selection" />,
};

export const CombinedContrast: Story = {
  name: "Under test: Pilot 6.1 · Combined contrast",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <NestedStateLayers initial="List selection" compareContrast />,
};

/** Navigation rows with placeholder copy. Hover and press a row; Tab to see the inset focus ring. */
export const Playground: Story = {
  render: (args) => (
    <List {...args}>
      <ListItem title="Title" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
      <ListItem title="Title" supportingText="Supporting text" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
      <ListItem title="Title" supportingText="Supporting text" thirdLine="Third line" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
    </List>
  ),
};

/** Match the three single-line rows in the 360 px Figma frame. */
export const FigmaExample: Story = {
  name: "Figma example",
  parameters: { figmaWidth: true },
  render: (args) => (
    <List {...args}>
      {[1, 2, 3].map(index => (
        <ListItem key={index} title="Title" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
      ))}
    </List>
  ),
};

/** Every line count with a divider. The last row demonstrates the end of the group. */
export const ItemStates: Story = {
  parameters: { figmaWidth: true },
  render: (args) => (
    <List {...args}>
      {[false, true].map(disabled => [1, 2, 3].map(lines => (
        <ListItem
          key={lines}
          title="Title"
          supportingText={lines >= 2 ? "Supporting text" : undefined}
          thirdLine={lines === 3 ? "Third line" : undefined}
          leading={{ type: "icon", icon: "plus" }}
          trailing={{ type: "chevron" }}
          onPress={() => undefined}
          disabled={disabled}
        />
      )))}
      <ListItem title="Last row" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
    </List>
  ),
};

/** Compare the leading and trailing instances in both enabled and disabled rows. */
export const SlotStates: Story = {
  parameters: { figmaWidth: true },
  render: function Slots(args) {
    const [checked, setChecked] = useState(false);
    const [selected, setSelected] = useState(false);
    const [enabled, setEnabled] = useState(true);
    return (
      <>
        {[false, true].map(disabled => (
          <List key={String(disabled)} {...args} header={disabled ? "Disabled" : "Enabled"}>
            <ListItem title="Chevron" leading={{ type: "icon", icon: "plus" }} trailing={{ type: "chevron" }} disabled={disabled} onPress={() => undefined} />
            <ListItem title="Meta" leading={{ type: "iconContainer", icon: "plus" }} trailing={{ type: "meta", meta: "Meta" }} disabled={disabled} onPress={() => undefined} />
            <ListItem title="Meta and chevron" leading={{ type: "iconContainer", icon: "plus", tone: "brand" }} trailing={{ type: "metaChevron", meta: "Meta" }} disabled={disabled} onPress={() => undefined} />
            <ListItem title="Badge" leading={{ type: "avatar", src: photo }} trailing={{ type: "badge", label: "Label" }} disabled={disabled} onPress={() => undefined} />
            <ListItem title="Button" leading={{ type: "thumbnail", src: photo }} trailing={{ type: "button", label: "Action" }} disabled={disabled} />
            <ListItem title="Checkbox" leading={{ type: "checkbox" }} selected={!disabled && checked} onSelectedChange={setChecked} disabled={disabled} />
            <ListItem title="Radio" leading={{ type: "radio" }} selected={!disabled && selected} onSelectedChange={setSelected} disabled={disabled} />
            <ListItem title="Switch" trailing={{ type: "switch" }} selected={disabled || enabled} onSelectedChange={setEnabled} disabled={disabled} />
          </List>
        ))}
      </>
    );
  },
};

export const StateLayers: Story = {
  name: "Under test: state layers",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <NavigationStateLayers initial="List" />,
};

/** In mixed groups the widest leading sets the title and divider column. */
export const LeadingSlot: Story = {
  render: (args) => (
    <List {...args} header="Leading">
      <ListItem title="Icon" leading={{ type: "icon", icon: "plus" }} onPress={() => undefined} />
      <ListItem title="Icon container" leading={{ type: "iconContainer", icon: "plus" }} onPress={() => undefined} />
      <ListItem title="Icon container, brand" leading={{ type: "iconContainer", icon: "plus", tone: "brand" }} onPress={() => undefined} />
      <ListItem title="Avatar" leading={{ type: "avatar", src: photo }} onPress={() => undefined} />
      <ListItem title="Thumbnail" leading={{ type: "thumbnail", src: photo }} onPress={() => undefined} />
      <ListItem title="Checkbox" leading={{ type: "checkbox" }} selected />
      <ListItem title="Disabled" leading={{ type: "icon", icon: "plus" }} disabled onPress={() => undefined} />
    </List>
  ),
};

/** Every trailing type, one per row. */
export const TrailingSlot: Story = {
  render: (args) => (
    <List {...args} header="Trailing">
      <ListItem title="Chevron" trailing={{ type: "chevron" }} onPress={() => undefined} />
      <ListItem title="Meta" trailing={{ type: "meta", meta: "Meta" }} onPress={() => undefined} />
      <ListItem title="Meta and chevron" trailing={{ type: "metaChevron", meta: "Meta" }} onPress={() => undefined} />
      <ListItem title="Badge" trailing={{ type: "badge", count: 3 }} onPress={() => undefined} />
      <ListItem title="Button" trailing={{ type: "button", label: "Label" }} />
      <ListItem title="Switch" trailing={{ type: "switch" }} selected />
      <ListItem title="Disabled switch" trailing={{ type: "switch" }} selected disabled />
    </List>
  ),
};

export const Compact: Story = { ...TrailingSlot, args: { density: "compact" } };

/** One column for photos, icons and rows without artwork. */
export const MixedRows: Story = {
  render: (args) => (
    <List {...args} header="Account">
      <ListItem title="My profile" leading={{ type: "avatar", src: photo }} href="#profile" trailing={{ type: "chevron" }} />
      <ListItem title="Flights" leading={{ type: "icon", icon: "flight" }} href="#flights" trailing={{ type: "badge", dot: true }} />
      <ListItem title="Saved trips" href="#saved" trailing={{ type: "badge", label: "New" }} />
      <ListItem title="Messages" href="#messages" trailing={{ type: "badge", count: 120 }} />
      <ListItem title="Alerts" href="#alerts" trailing={{ type: "badge", count: 0 }} />
      <ListItem title="Travel documents" href="#documents" trailing={{ type: "badge", label: "Expired", intent: "danger", emphasis: "strong" }} />
      <ListItem title="Rewards" disabled onPress={() => undefined} trailing={{ type: "badge", dot: true }} />
      <ListItem title="International flight bookings and other reservations" supportingText="Review your payment history and download receipts for past journeys" href="#bookings" trailing={{ type: "metaChevron", meta: "₹1,23,45,678.90" }} />
    </List>
  ),
};

function AirlineFilter() {
  const airlines = [
    ["IndiGo", "₹4,532"],
    ["Air India", "₹5,120"],
    ["Akasa Air", "₹4,890"],
    ["SpiceJet", "₹4,710"],
  ] as const;
  const [picked, setPicked] = useState<string[]>(["IndiGo"]);
  return (
    <div style={{ width: "280px" /* the web filter panel width in the spec */ }}>
      <List density="compact" header="Airlines" dividers={false} selectionMode="multiple">
        {airlines.map(([name, price]) => (
          <ListItem
            key={name}
            title={name}
            leading={{ type: "checkbox" }}
            trailing={{ type: "meta", meta: price }}
            selected={picked.includes(name)}
            onSelectedChange={(on) => setPicked((current) => (on ? [...current, name] : current.filter((n) => n !== name)))}
          />
        ))}
      </List>
    </div>
  );
}

/** One label owns the whole row. Tab focuses its control and arrows change the seat. */
export const Selection: Story = {
  render: function SelectionRows() {
    const [checked, setChecked] = useState(true);
    const [seat, setSeat] = useState("Window seat");
    const [alerts, setAlerts] = useState(true);
    return (
      <>
        <List selectionMode="multiple" header="Booking options">
          <ListItem title="Free cancellation" leading={{ type: "checkbox" }} selected={checked} onSelectedChange={setChecked} />
          <ListItem title="Meals included" leading={{ type: "checkbox" }} selected disabled />
        </List>
        <List selectionMode="single" header="Seat preference">
          {["Window seat", "Aisle seat"].map(title => (
            <ListItem key={title} title={title} leading={{ type: "radio" }} selected={seat === title} onSelectedChange={() => setSeat(title)} />
          ))}
          <ListItem title="Extra legroom" leading={{ type: "radio" }} disabled />
        </List>
        <List header="Notifications">
          <ListItem title="Fare alerts" trailing={{ type: "switch" }} selected={alerts} onSelectedChange={setAlerts} />
          <ListItem title="Trip updates" trailing={{ type: "switch" }} disabled />
        </List>
      </>
    );
  },
};

function Notifications() {
  const [on, setOn] = useState({ whatsapp: true, price: false, offers: false });
  const row = (key: keyof typeof on, title: string, supporting?: string) => (
    <ListItem title={title} supportingText={supporting} trailing={{ type: "switch" }} selected={on[key]} onSelectedChange={(value) => setOn((current) => ({ ...current, [key]: value }))} />
  );
  return (
    <List variant="grouped" header="Notifications">
      {row("whatsapp", "Trip updates on WhatsApp", "Booking confirmations and gate changes")}
      {row("price", "Price drop alerts")}
      {row("offers", "Offers and deals")}
    </List>
  );
}

/** The spec examples with realistic copy. */
export const Examples: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3xl)", alignItems: "flex-start" }}>
      <div style={{ width: "var(--spacing-320)" }}>
        <List header="Popular cities">
          <ListItem title="New Delhi, India" supportingText="Indira Gandhi International Airport" leading={{ type: "icon", icon: "flight" }} trailing={{ type: "meta", meta: "DEL" }} onPress={() => undefined} />
          <ListItem title="Mumbai, India" supportingText="Chhatrapati Shivaji International Airport" leading={{ type: "icon", icon: "flight" }} trailing={{ type: "meta", meta: "BOM" }} onPress={() => undefined} />
          <ListItem title="Bengaluru, India" supportingText="Kempegowda International Airport" leading={{ type: "icon", icon: "flight" }} trailing={{ type: "meta", meta: "BLR" }} onPress={() => undefined} />
        </List>
      </div>
      <div style={{ width: "var(--spacing-320)", padding: "var(--space-md) 0", background: "var(--color-canvas-secondary)" }}>
        <List variant="grouped" header="Account">
          <ListItem title="My trips" leading={{ type: "iconContainer", icon: "flight" }} trailing={{ type: "chevron" }} href="#trips" />
          <ListItem title="Notifications" leading={{ type: "iconContainer", icon: "bell" }} trailing={{ type: "badge", label: "3 new" }} href="#notifications" />
          <ListItem title="Verify your email" supportingText="Get booking updates on time" leading={{ type: "iconContainer", icon: "info", tone: "brand" }} trailing={{ type: "chevron" }} href="#verify" />
        </List>
        <List variant="grouped" header="Support">
          <ListItem title="Help centre" leading={{ type: "iconContainer", icon: "info" }} trailing={{ type: "chevron" }} href="#help" />
          <ListItem title="Travellers" leading={{ type: "iconContainer", icon: "person" }} trailing={{ type: "chevron" }} href="#travellers" />
        </List>
      </div>
      <AirlineFilter />
      <div style={{ width: "var(--spacing-320)", display: "grid", gap: "var(--space-xl)" }}>
        <List header="Hotels in Goa">
          <ListItem title="Taj Exotica Resort & Spa" supportingText="Benaulim · 4.6 (2,140 reviews)" thirdLine="Free breakfast" leading={{ type: "thumbnail", src: photo }} trailing={{ type: "meta", meta: "₹18,400" }} onPress={() => undefined} />
          <ListItem title="W Goa" supportingText="Vagator · 4.4 (1,260 reviews)" thirdLine="Free cancellation" leading={{ type: "thumbnail", src: photo }} trailing={{ type: "meta", meta: "₹22,900" }} onPress={() => undefined} />
        </List>
        <List header="Saved travellers">
          <ListItem title="Rahul Verma" supportingText="Adult · Passport added" leading={{ type: "iconContainer", icon: "person" }} trailing={{ type: "button", label: "Add", accessibleLabel: "Add Rahul Verma" }} />
        </List>
        <Notifications />
      </div>
    </div>
  ),
};

/** Grouped lists belong on the grey page. */
export const GroupedOnGrey: Story = {
  render: (args) => (
    <Canvas tone="grey">
      <List {...args} variant="grouped" header="Section header">
        <ListItem title="Title" leading={{ type: "iconContainer", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
        <ListItem title="Title" leading={{ type: "iconContainer", icon: "plus" }} trailing={{ type: "chevron" }} onPress={() => undefined} />
      </List>
    </Canvas>
  ),
};
