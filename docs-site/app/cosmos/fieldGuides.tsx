import { Anatomy, Example } from "./GuideExample";
import type { Guide } from "./Accessibility";
import { Input } from "../../../storybook/src/components/Input/Input";
import { PhoneInput } from "../../../storybook/src/components/PhoneInput/PhoneInput";
import { Slider } from "../../../storybook/src/components/Slider/Slider";

function Fare({
  value = 3000,
  stepped = false,
  unit = true,
}: {
  value?: number | [number, number];
  stepped?: boolean;
  unit?: boolean;
}) {
  return (
    <div className="bi-stack">
      <Slider
        label={Array.isArray(value) ? "Fare range" : "Max fare"}
        max={5000}
        defaultValue={value}
        step={stepped ? 500 : undefined}
        showLimits
        showTicks={stepped}
        showTooltip={false}
        formatValue={(n) => (unit ? "₹" : "") + n.toLocaleString("en-IN")}
      />
    </div>
  );
}

export const fieldGuides = {
  input: {
    guidelines: (
      <>
        <section>
          <h3>Name the value</h3>
          <p>
            Use a persistent label such as “Destination”. The label floats when
            the traveller types or focuses an editable field. Use a placeholder
            for an example, such as “Goa”, that can disappear after entry.
          </p>
          <div className="bi-pair">
            <Example
              title="Empty"
              caption="Destination names the field before a traveller starts typing."
            >
              <Input label="Destination" />
            </Example>
            <Example
              title="Populated"
              caption="Goa appears below the floating label, so the meaning survives entry."
            >
              <Input label="Destination" defaultValue="Goa" />
            </Example>
          </div>
        </section>
        <Anatomy copy="A search icon signals a lookup. The floating label names the destination field even after “Goa” fills it. Use the supporting line to say which kinds of places people can search for.">
          <Input
            label="Destination"
            leadingIcon="search"
            defaultValue="Goa"
            supportingText="Search by city or airport."
          />
        </Anatomy>
        <section>
          <h3>Separate units</h3>
          <p>
            Keep ₹ in the prefix and accept the amount as digits. Include the
            currency in the accessible label or hint. Use{" "}
            <a href="#phone-input">Phone input</a> for a country code and local
            number.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="A fixed rupee prefix leaves only the digits to edit."
            >
              <Input label="Budget" defaultValue="4500" prefix="₹" />
            </Example>
            <Example
              verdict="Don’t"
              caption="Putting the symbol inside the editable value allows it to be deleted."
            >
              <Input label="Budget" defaultValue="₹4500" />
            </Example>
          </div>
        </section>
        <section>
          <h3>Use icons sparingly</h3>
          <p>
            A leading search icon can reinforce a destination field. Give an
            actionable trailing icon a name such as “Show password”. Clear
            appears while editing a populated, clearable field and returns focus
            after clearing it.
          </p>
        </section>
        <section>
          <h3>Help people recover</h3>
          <p>
            Validate on blur or submission. Keep the entered value, replace the
            hint with a correction such as “Enter an amount above ₹6,000”, then
            restore the hint when the value is valid.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Keep the amount and explain the minimum needed for a match."
            >
              <Input
                label="Budget"
                defaultValue="4500"
                prefix="₹"
                invalid
                supportingText="Enter an amount above ₹6,000."
              />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Invalid” makes the traveller guess what the fare limit is."
            >
              <Input
                label="Budget"
                defaultValue="4500"
                prefix="₹"
                invalid
                supportingText="Invalid"
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose the right input</h3>
          <p>
            Use a labelled picker trigger for dates or traveller counts. For a
            short fixed set of fares, show the choices with{" "}
            <a href="#radio">Radio</a>. Keep each typed field to one value on
            one line.
          </p>
        </section>
        <section>
          <h3>Check the layout</h3>
          <p>
            Keep the 56 px field height and allow supporting text to wrap below.
            Try a long city name on a narrow screen and check that the prefix,
            clear button and trailing icon stay reachable.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab into Destination. Enter a city and use the Clear button with Enter. Check that focus returns to the input and that the next Tab moves beyond the empty field.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Read-only"
          caption="A read-only booking reference stays available for selection and copying."
        >
          <Input
            label="Booking reference"
            defaultValue="MMT427"
            readOnly
            trailingIcon="info"
          />
        </Example>
        <Example
          title="Disabled"
          caption="A disabled referral field is skipped. Explain the restriction outside the field."
        >
          <Input
            label="Referral code"
            disabled
            supportingText="Only for first bookings."
          />
        </Example>
      </div>
    ),
    touch:
      "Keep the 56 px field and let the hint wrap below it. Try tapping near the end of a long value. Editing the last digit should never trigger Clear or a trailing action.",
    reader:
      "Check that the visible label names the field. On error, announce the invalid state and the new correction through the field description. Include “rupees” when the amount has a ₹ prefix.",
    contrast: {
      label: "Label on field",
      foreground: "input.label-default",
      background: "input.bg-default",
      sample: <Input label="Destination" defaultValue="Goa" />,
      note: "Compare the floating label with the field fill. The resting outline has low contrast on white, so also check that the label and focus state make the field easy to find.",
    },
  },
  "phone-input": {
    guidelines: (
      <>
        <section>
          <h3>Explain the purpose</h3>
          <p>
            Use a persistent label such as “Mobile number”. Say where the
            booking confirmation or verification code will go before asking for
            the number.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Explain where the verification code will go before entry."
            >
              <PhoneInput
                label="Mobile number"
                supportingText="We’ll text a code to this number."
              />
            </Example>
            <Example
              verdict="Don’t"
              caption="A generic hint repeats the label and leaves the purpose unclear."
            >
              <PhoneInput
                label="Mobile number"
                supportingText="Enter your number."
              />
            </Example>
          </div>
        </section>
        <Anatomy copy="The country selector holds the flag and dial code. The divider separates it from the editable national number. Keep the purpose of the number below both parts.">
          <PhoneInput
            defaultValue="9876543210"
            supportingText="Booking updates go to this number."
          />
        </Anatomy>
        <section>
          <h3>Start with a country</h3>
          <p>
            Use a known traveller preference when available. Show the dial code
            beside the flag and let the traveller change it. Several countries
            share +1, so the country name matters in the picker.
          </p>
          <div className="bi-pair">
            <Example
              title="Saved country"
              caption="Show +91 with the Indian flag when India is the saved preference."
            >
              <PhoneInput label="Mobile number" />
            </Example>
            <Example
              title="International paste"
              caption="After a +971 paste, show the UAE flag and keep only the local digits in the field."
            >
              <PhoneInput
                label="Mobile number"
                defaultCountry="AE"
                defaultValue="501234567"
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Accept pasted numbers</h3>
          <p>
            Let people paste a full international number. For example, pasting
            +971 50 123 4567 selects the UAE and puts 50 123 4567 in the field.
            Avoid repeating the country code in a prefix.
          </p>
        </section>
        <section>
          <h3>Validate after entry</h3>
          <p>
            Wait until blur or submission before showing an error. Preserve the
            digits and give a correction such as “Enter a 9-digit UAE mobile
            number”. Explain a missing required number separately.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Ask for the missing digits and preserve the five already entered."
            >
              <PhoneInput
                label="Mobile number"
                defaultCountry="AE"
                defaultValue="50123"
                invalid
                supportingText="Enter a 9-digit UAE mobile number."
              />
            </Example>
            <Example
              verdict="Don’t"
              caption="Clearing the field forces the traveller to start over."
            >
              <PhoneInput
                label="Mobile number"
                defaultCountry="AE"
                invalid
                supportingText="Enter a 9-digit UAE mobile number."
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Use the right value</h3>
          <p>
            Use the national number for display and the validated international
            value for submission. Read isValid and e164 from onValueChange. Keep
            real numbers out of shared examples.
          </p>
        </section>
        <section>
          <h3>Support keyboards</h3>
          <p>
            Keep the country picker first in the tab order and give it a clear
            name. Use a telephone keyboard for the number. Use{" "}
            <a href="#input">Input</a> for booking references and verification
            codes.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Open the country selector with the keyboard and choose a country. Tab to the number and paste a complete international number. Check that focus stays in the field when the country changes.",
    examples: (
      <div className="bi-pair">
        <Example
          title="United States"
          caption="The United States uses +1. Its flag helps sighted readers check the current selection."
        >
          <PhoneInput label="Mobile number" defaultCountry="US" />
        </Example>
        <Example
          title="Canada"
          caption="Canada also uses +1. Include the country name in each picker option."
        >
          <PhoneInput label="Mobile number" defaultCountry="CA" />
        </Example>
      </div>
    ),
    touch:
      "Allow a tap anywhere on the flag and code to open the picker. A tap on the digits should bring up the phone keyboard. Keep both areas distinct on a narrow screen.",
    reader:
      "Listen for two named controls in order, “Country code” and “Mobile number”. Verify that the selected country and dial code are spoken together. Read a validation error alongside the local number.",
    contrast: {
      label: "Dial code on field",
      foreground: "input.country-code",
      background: "input.bg-default",
      sample: <PhoneInput label="Mobile number" defaultCountry="AE" />,
      note: "Check the dial code on the field fill. Keep the code visible alongside the flag, including after a country change.",
    },
  },
  slider: {
    guidelines: (
      <>
        <section>
          <h3>Define the unit</h3>
          <p>
            Label the control “Price per night” or “Maximum fare”. Include the
            currency in displayed and spoken values. Keep the current amount
            visible as the thumb moves.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="The ₹ symbol ties the current value and both limits to the same currency."
            >
              <Fare />
            </Example>
            <Example
              verdict="Don’t"
              caption="Without a currency, 3,000 has no clear unit for international travellers."
            >
              <Fare unit={false} />
            </Example>
          </div>
        </section>
        <Anatomy copy="The header pairs the fare with its current value. The two thumbs bound the highlighted interval. Keep the scale limits below the track so people can distinguish the available fares from their selection.">
          <Fare value={[1500, 4000]} stepped />
        </Anatomy>
        <section>
          <h3>Set meaningful bounds</h3>
          <p>
            Use the available fare range to set the limits. Start with both
            endpoints selected for an unrestricted range. Set minGap only when
            the task needs a minimum separation.
          </p>
          <div className="bi-pair">
            <Example
              title="Maximum only"
              caption="One thumb caps the fare at ₹3,000. Lower fares remain eligible."
            >
              <Fare />
            </Example>
            <Example
              title="Price range"
              caption="Two thumbs keep only fares between ₹1,000 and ₹3,000."
            >
              <Fare value={[1000, 3000]} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Pick a step</h3>
          <p>
            Use Continuous to explore a broad range. Choose Discrete for
            meaningful increments, such as ₹500. Keep both endpoints reachable
            and hide ticks when they become crowded.
          </p>
          <div className="bi-pair">
            <Example
              title="Continuous"
              caption="Leave the track clear when travellers can explore any fare."
            >
              <Fare />
            </Example>
            <Example
              title="Discrete"
              caption="Ten ₹500 steps fit on this short scale. Use ticks to show the stops."
            >
              <Fare stepped />
            </Example>
          </div>
        </section>
        <section>
          <h3>Separate preview from search</h3>
          <p>
            Update the displayed value during a drag. Use onChangeEnd for a new
            results request so dragging across several prices triggers one
            search.
          </p>
        </section>
        <section>
          <h3>Check both thumbs</h3>
          <p>
            Give each thumb a distinct minimum or maximum name. Tab to each
            thumb and check the arrow keys, Home and End. Keep the bubble inside
            the track at both limits.
          </p>
        </section>
        <section>
          <h3>Allow precise entry</h3>
          <p>
            Pair the slider with labelled <a href="#input">Inputs</a> for exact
            values. Keep the numbers in sync in both directions and explain an
            invalid range beside the fields.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to Minimum fare range and press Right once on a ₹500 scale. Tab to Maximum and check that Home stops at the permitted gap. End should reach the highest fare.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Before Right"
          caption="The initial range starts at ₹1,000 and ends at ₹3,000."
        >
          <Fare stepped value={[1000, 3000]} />
        </Example>
        <Example
          title="After Right"
          caption="One step moves only the lower bound to ₹1,500."
        >
          <Fare stepped value={[1500, 3000]} />
        </Example>
      </div>
    ),
    touch:
      "Let a tap on the track change the value without dragging. Check both handles near the ends. Provide labelled number fields when a traveller needs to enter an exact amount.",
    reader:
      "Check the minimum and maximum names separately. VoiceOver and TalkBack should read each amount with its currency and announce the new value after every adjustment.",
    contrast: {
      label: "Active and inactive tracks",
      foreground: "slider.track-active",
      background: "slider.track-inactive",
      graphic: true,
      sample: <Fare />,
      note: "Compare the two track colours where they meet. Keep the thumb and numeric value visible even when the track colours are hard to distinguish.",
    },
  },
} satisfies Record<string, Guide>;
