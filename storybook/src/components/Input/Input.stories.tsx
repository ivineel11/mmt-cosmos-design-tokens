import type { Meta, StoryObj } from "@storybook/react-vite";
import { NestedStateLayers } from "../../previews/state-layers/NestedStateLayers";
import { useId, useState } from "react";
import { PhoneInput } from "../PhoneInput/PhoneInput";
import { FormStateLayers } from "../../previews/state-layers/FormStateLayers";
import { Matrix } from "../storybook-helpers";
import { Input } from "./Input";

const meta = {
  title: "Components/Input",
  component: Input,
  args: { label: "Label", supportingText: "Supporting text", placeholder: "Placeholder", clearable: false, invalid: false, readOnly: false, disabled: false },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NestedLayers: Story = {
  name: "Under test: nested state layers",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <NestedStateLayers initial="Input actions" />,
};

export const CombinedContrast: Story = {
  name: "Under test: Pilot 6.1 · Combined contrast",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <NestedStateLayers initial="Input actions" compareContrast />,
};

export const Playground: Story = {
  argTypes: {
    id: { control: "text" },
    "aria-describedby": { control: "text" },
    defaultValue: { control: "text" },
    disabled: { type: "boolean", control: "boolean" },
    readOnly: { type: "boolean", control: "boolean" },
  },
  decorators: [(Story) => (
    <div style={{ width: "min(var(--spacing-240) + var(--spacing-40), 100vw - var(--spacing-32))", maxWidth: "100%" }}>
      <Story />
    </div>
  )],
};

/** The wider Figma instances exercise the dial code, accented values and wrapped errors. */
export const FigmaExamples: Story = {
  name: "Figma examples",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-md)", width: "min(var(--spacing-320), 100vw - var(--spacing-32))", maxWidth: "100%" }}>
      <PhoneInput supportingText="We will send a 6-digit OTP to this number." />
      <PhoneInput defaultValue="9876543210" supportingText="We will send a 6-digit OTP to this number." />
      <PhoneInput defaultValue="9876543210" invalid supportingText="Enter a valid 10-digit mobile number to receive your booking details." />
      <Input label="Full name" defaultValue="Agnes Müller" supportingText="Enter your name as it appears on your passport." />
      <Input label="Booking ID" defaultValue="DEL-6Q9Y" invalid supportingText="Check the booking ID and try again. You can find it on your ticket." />
    </div>
  ),
};

export const StateLayers: Story = {
  name: "Under test: state layers",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <FormStateLayers initial="Input" />,
};

const ROWS = ["empty", "populated", "empty error", "populated error"] as const;
const COLUMNS = ["default", "read-only", "disabled"] as const;

/**
 * Value by intent, at rest, read-only and disabled. Hover, press and click into a field for
 * Hover, Pressed and Active; type into a clearable field (Slots) for Typing.
 */
export const States: Story = {
  render: () => (
    <Matrix
      rows={ROWS}
      columns={COLUMNS}
      cell={(row, column) => (
        <div style={{ width: "var(--spacing-240)" }}>
          <Input
            label="Label"
            supportingText="Supporting text"
            placeholder="Placeholder"
            defaultValue={row.startsWith("populated") ? "Input text" : undefined}
            invalid={row.endsWith("error")}
            readOnly={column === "read-only"}
            disabled={column === "disabled"}
          />
        </div>
      )}
    />
  ),
};

function Password({ clearable = false }: { clearable?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <Input
      label="Password"
      clearable={clearable}
      type={shown ? "text" : "password"}
      autoComplete="current-password"
      defaultValue="trip2goa!"
      supportingText="Use at least 8 characters."
      trailingIcon={shown ? "visibility-off" : "visibility"}
      trailingIconLabel={shown ? "Hide password" : "Show password"}
      onTrailingIconClick={() => setShown((s) => !s)}
    />
  );
}

function Search() {
  const [value, setValue] = useState("Goa");
  return <Input label="Where to?" placeholder="City, area or hotel name" leadingIcon="search" clearable value={value} onChange={(event) => setValue(event.target.value)} />;
}

/** Prefix, icons, the Clear button of the Typing state (click into "Where to?") and the trailing icon button. */
export const Slots: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-320)", maxWidth: "100%" }}>
      <Input label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" supportingText="We will send a 6-digit OTP to this number." />
      <Search />
      <Password clearable />
      <Input label="Departure" leadingIcon="calendar" defaultValue="Fri, 24 Oct" readOnly aria-haspopup="dialog" />
    </div>
  ),
};

const emailError = "Check the part after @. Enter a full email address such as name@example.com.";

function ContactDetails() {
  const hint = useId();
  const [emailInvalid, setEmailInvalid] = useState(true);
  const [phoneInvalid, setPhoneInvalid] = useState(true);
  return (
    <div role="group" aria-label="Booking contacts" style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-320)", maxWidth: "100%" }}>
      <span id={hint}>We’ll send booking updates to these contacts.</span>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue="priya.sharma@gmail"
        aria-describedby={hint}
        invalid={emailInvalid}
        supportingText={emailInvalid ? emailError : undefined}
        onChange={() => setEmailInvalid(false)}
      />
      <PhoneInput
        defaultCountry="AE"
        defaultValue="50123456"
        aria-describedby={hint}
        invalid={phoneInvalid}
        supportingText={phoneInvalid ? "Enter a 9-digit UAE mobile number without the country code (+971)." : undefined}
        onValueChange={() => setPhoneInvalid(false)}
      />
    </div>
  );
}

/** Editing a field clears its error and keeps the shared booking hint. */
export const SupportingText: Story = { render: () => <ContactDetails /> };

/** Narrow fields keep long text on one line and leave room for the controls. */
export const LongContent: Story = {
  render: () => (
    <div role="group" aria-label="Travel details" style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-240)", maxWidth: "100%" }}>
      <Input
        label="Destination airport or metropolitan area"
        leadingIcon="search"
        placeholder="Search by city, airport or station code"
        defaultValue="Chhatrapati Shivaji Maharaj International Airport (BOM)"
        clearable
      />
      <PhoneInput label="Passenger mobile number" defaultCountry="AE" defaultValue="501234567" clearable />
      <Input label="Departure date for the return flight" readOnly trailingIcon="calendar" defaultValue="Friday, 24 October" />
      <PhoneInput label="Saved mobile number" readOnly trailingIcon="person" defaultValue="9876543210" />
    </div>
  ),
};

/** The spec examples with realistic copy. */
export const Examples: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-7xl)", alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-320)" }}>
        <Input label="From" leadingIcon="flight" defaultValue="New Delhi (DEL)" />
        <Input label="To" leadingIcon="flight" defaultValue="Mumbai (BOM)" />
        <Input label="Departure" leadingIcon="calendar" defaultValue="Fri, 24 Oct" readOnly aria-haspopup="dialog" />
        <Input label="Travellers" leadingIcon="person" defaultValue="2 adults" readOnly aria-haspopup="dialog" />
      </div>
      <div style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-320)" }}>
        <Input label="Full name as on ID" autoComplete="name" defaultValue="Priya Sharma" />
        <Input label="Email" type="email" autoComplete="email" defaultValue="priya.sharma@gmail" invalid supportingText={emailError} />
        <Password />
      </div>
      <div style={{ display: "grid", gap: "var(--space-md)", width: "var(--spacing-320)" }}>
        <Search />
        <Input label="Promo code" supportingText="Codes are case sensitive." autoCapitalize="characters" clearable />
        <Input label="Wallet balance" defaultValue="₹0" disabled supportingText="Add money to your wallet to pay with it." />
      </div>
    </div>
  ),
};
