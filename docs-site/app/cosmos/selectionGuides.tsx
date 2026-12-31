import { Anatomy, Example } from "./GuideExample";
import type { Guide } from "./Accessibility";
import { Checkbox } from "../../../storybook/src/components/Checkbox/Checkbox";
import { Radio } from "../../../storybook/src/components/Radio/Radio";
import { Switch } from "../../../storybook/src/components/Switch/Switch";
import { Chip } from "../../../storybook/src/components/Chip/Chip";
import { ChipVertical } from "../../../storybook/src/components/Chip/ChipVertical";
import photo from "../../../storybook/src/components/Chip/sample-photo.jpg";
import { Button } from "../../../storybook/src/components/Button/Button";

import { useId } from "react";
function Fares({ details = true, flexible = false, empty = false }) {
  const name = useId();
  return (
    <div className="bi-stack">
      <strong>Fare type</strong>
      <Radio
        name={name}
        label="Standard"
        description={details ? "Included" : undefined}
        defaultChecked={!empty && !flexible}
      />
      <Radio
        name={name}
        label="Flexible"
        description={details ? "Free date changes · +₹850" : undefined}
        defaultChecked={flexible}
      />
    </div>
  );
}

function Alerts({
  on = false,
  disabled = false,
  save = false,
  label = "Price alerts",
}) {
  return (
    <div className="bi-card">
      <div className="bi-item">
        <strong>{label}</strong>
        <Switch
          aria-label={label}
          defaultChecked={on}
          disabled={disabled}
          showIcon
        />
      </div>
      <span>
        {disabled
          ? "Verify your email to get fare alerts."
          : "Email me when the fare drops."}
      </span>
      {save && (
        <div className="bi-actions">
          <Button label="Save" />
        </div>
      )}
    </div>
  );
}

export const selectionGuides = {
  checkbox: {
    guidelines: (
      <>
        <section>
          <h3>Group related choices</h3>
          <p>
            Ask “Who needs a meal?” once above the list. Give each traveller a
            separate checkbox so people can choose any combination, including
            none.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Asha can order a meal without choosing one for Sam."
            >
              <div className="bi-stack">
                <strong>Who needs a meal?</strong>
                <Checkbox label="Asha" defaultChecked />
                <Checkbox label="Sam" />
              </div>
            </Example>
            <Example
              verdict="Don’t"
              caption="One shared box forces both travellers to make the same choice."
            >
              <div className="bi-stack">
                <strong>Who needs a meal?</strong>
                <Checkbox label="Asha and Sam" defaultChecked />
              </div>
            </Example>
          </div>
        </section>
        <Anatomy copy="The tick answers the question in the label. Use the line below for a condition that could change the decision. Here, the traveller can see which bag the allowance covers.">
          <Checkbox
            label="Add cabin baggage"
            description="One bag up to 7 kg"
            defaultChecked
          />
        </Anatomy>
        <section>
          <h3>Explain the cost</h3>
          <p>
            Leave paid extras unchecked. Put “Add checked baggage” on the first
            line and the allowance and price below, such as “15 kg · ₹1,200 per
            traveller”.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Let the traveller opt in after seeing the baggage allowance and price."
            >
              <Checkbox
                label="Add checked baggage"
                description="15 kg · ₹1,200 per traveller"
              />
            </Example>
            <Example
              verdict="Don’t"
              caption="A preselected extra adds ₹1,200 per traveller unless someone spots it."
            >
              <Checkbox
                label="Add checked baggage"
                description="15 kg · ₹1,200 per traveller"
                defaultChecked
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Use mixed for a parent</h3>
          <p>
            If two of three travellers are selected, show a dash on “Select all
            travellers”. Activating it selects all three. Clear the dash as soon
            as everyone or no one is selected.
          </p>
          <div className="bi-pair">
            <Example
              title="Mixed · Two of three"
              caption="A dash shows that Asha and Neel have meals and Sam does not."
            >
              <div className="bi-stack">
                <strong>Who needs a meal?</strong>
                <Checkbox label="Select all travellers" indeterminate />
                <Checkbox label="Asha" defaultChecked />
                <Checkbox label="Neel" defaultChecked />
                <Checkbox label="Sam" />
              </div>
            </Example>
            <Example
              title="Checked · All three"
              caption="Checking the parent adds Sam and replaces the dash with a tick."
            >
              <div className="bi-stack">
                <strong>Who needs a meal?</strong>
                <Checkbox label="Select all travellers" defaultChecked />
                <Checkbox label="Asha" defaultChecked />
                <Checkbox label="Neel" defaultChecked />
                <Checkbox label="Sam" defaultChecked />
              </div>
            </Example>
          </div>
        </section>
        <section>
          <h3>Handle errors</h3>
          <p>
            After submission, place a specific correction beside the choice,
            such as “Accept the fare rules to continue.” Keep the label readable
            and preserve every other selection.
          </p>
        </section>
        <section>
          <h3>Make the row easy to tap</h3>
          <p>
            Allow a 48 × 48 px target around the box at every size. Let long
            labels wrap beside the box. When a <a href="#list">List</a> row
            provides the label, make the whole row one target with a single
            accessible name.
          </p>
        </section>
        <section>
          <h3>Choose another control</h3>
          <p>
            Use <a href="#radio">Radio</a> for one fare type. Use a{" "}
            <a href="#switch">Switch</a> when turning on price alerts takes
            effect immediately.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to each available choice. Use Space on a mixed parent and check that the whole group becomes selected. Tab again to change just one traveller.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Required choice"
          caption="After submission, explain why the empty box needs attention."
        >
          <Checkbox
            label="I accept the fare rules"
            invalid
            description="Accept the fare rules to continue."
          />
        </Example>
        <Example
          title="Accepted"
          caption="Clear the error as soon as the traveller accepts the rules."
        >
          <Checkbox label="I accept the fare rules" defaultChecked />
        </Example>
      </div>
    ),
    touch:
      "Centre a 48 × 48 target on the box. Tapping the description should toggle the same choice. Keep a link to the fare rules outside the label.",
    reader:
      "Listen for “Select all travellers, partially checked” when only some children are selected. Check the mixed value in VoiceOver and the tri-state announcement in TalkBack.",
    contrast: {
      label: "Tick on selected box",
      foreground: "checkbox.icon-selected-default",
      background: "checkbox.bg-selected-default",
      graphic: true,
      sample: <Checkbox label="Add a meal" defaultChecked />,
      note: "Compare the tick with its fill. Check the empty outline separately against the page.",
    },
  },
  radio: {
    guidelines: (
      <>
        <section>
          <h3>Name the group</h3>
          <p>
            Use a fieldset and a short legend such as “Fare type”. Give all
            options the same group name and each option a distinct submitted
            value.
          </p>
          <div className="bi-pair">
            <Example
              title="Standard selected"
              caption="A single question and two named options describe one decision."
            >
              <Fares details={false} />
            </Example>
            <Example
              title="No default"
              caption="Starting without a selection leaves the choice open until the traveller responds."
            >
              <Fares empty details={false} />
            </Example>
          </div>
        </section>
        <Anatomy copy="A ring marks each option and a dot identifies the chosen one. Keep the choice on the first line and explain its effect below. “No preference” gives travellers a way to give up a seat request.">
          <Radio
            name="seat-example"
            label="No preference"
            description="We’ll assign a seat at check-in."
            defaultChecked
          />
        </Anatomy>
        <section>
          <h3>Make costs comparable</h3>
          <p>
            Lead with parallel labels such as “Standard” and “Flexible”. Put
            “Included” and “Free date changes · +₹850” in the descriptions so
            travellers can compare the upgrade before choosing.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Show the upgrade price alongside the benefit before selection."
            >
              <Fares />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Flexible” alone gives no indication that changing fares adds ₹850."
            >
              <Fares details={false} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose a safe default</h3>
          <p>
            Preselect a fare only if it is an expected, safe choice. For a
            decision that needs explicit consent, start with no selection. Offer
            a visible “No preference” option when travellers can opt out.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Standard keeps the advertised price."
            >
              <Fares />
            </Example>
            <Example
              verdict="Don’t"
              caption="Preselecting Flexible silently adds the upgrade to the total."
            >
              <Fares flexible />
            </Example>
          </div>
        </section>
        <section>
          <h3>Validate together</h3>
          <p>
            If a required choice is missing, mark the group’s options invalid
            and associate one correction with the group, such as “Choose a fare
            to continue.” Keep the error visible until the traveller chooses.
          </p>
        </section>
        <section>
          <h3>Keep one target per option</h3>
          <p>
            Reserve 48 × 48 px around each ring. In a <a href="#list">List</a>,
            let the row select the option. Pressing an already selected radio
            keeps it selected.
          </p>
        </section>
        <section>
          <h3>Choose another control</h3>
          <p>
            Use <a href="#checkbox">Checkbox</a> for multiple extras. A{" "}
            <a href="#segmented-control">Segmented control</a> works for
            switching between views of the same results.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab once to enter the group. Press Down to move from Standard to Flexible, then Tab to leave the group. Space on Flexible should leave it selected.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Before Down"
          caption="The filled ring marks Standard as the current fare."
        >
          <Fares />
        </Example>
        <Example
          title="After Down"
          caption="After the arrow key, the dot moves to Flexible and Standard clears."
        >
          <Fares flexible />
        </Example>
      </div>
    ),
    touch:
      "Give each option a 48 × 48 target around the ring. Tapping the price or description selects that same fare. Allow space for a translated benefit to wrap.",
    reader:
      "Check that VoiceOver and TalkBack announce the group name, option, position and selection. Read the upgrade cost as a description. Associate a missing-choice error once with the group.",
    contrast: {
      label: "Selected dot on field",
      foreground: "radio.dot-selected-default",
      background: "radio.bg-default",
      graphic: true,
      sample: <Radio name="contrast-fare" label="Standard" defaultChecked />,
      note: "Check the dot against the inside of the ring. Keep the dot visible so selection also changes the shape.",
    },
  },
  switch: {
    guidelines: (
      <>
        <section>
          <h3>Apply immediately</h3>
          <p>
            Use a switch for a preference such as receiving fare alerts. Show
            the new state as soon as the traveller toggles it. Avoid a second
            Save action.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Turning on Price alerts starts email updates immediately."
            >
              <Alerts on />
            </Example>
            <Example
              verdict="Don’t"
              caption="An extra Save button leaves people unsure whether alerts are already on."
            >
              <Alerts on save />
            </Example>
          </div>
        </section>
        <Anatomy copy="The track shows where the thumb can move. In a left-to-right layout the thumb sits on the right when alerts are on. A tick reinforces the position. Keep the setting name outside the track.">
          <div className="bi-card">
            <div className="bi-item">
              <strong>Fare alerts</strong>
              <Switch defaultChecked showIcon aria-label="Fare alerts" />
            </div>
          </div>
        </Anatomy>
        <section>
          <h3>Name the setting</h3>
          <p>
            Keep “Price alerts” visible in both states. Put delivery details
            such as “Email me when the fare drops” below the label. Let the
            switch communicate on or off.
          </p>
          <div className="bi-pair">
            <Example verdict="Do" caption="The setting keeps its name when on.">
              <Alerts on />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Turn off alerts” next to an on switch makes the current value ambiguous."
            >
              <Alerts on label="Turn off alerts" />
            </Example>
          </div>
        </section>
        <section>
          <h3>Make the row tappable</h3>
          <p>
            Place the switch at the trailing edge of a <a href="#list">List</a>{" "}
            row. Make the label and switch one target. Keep links and other
            actions in separate rows.
          </p>
        </section>
        <section>
          <h3>Handle a failed save</h3>
          <p>
            Restore the previous value if the update fails. Explain what
            happened and offer a retry, for example with a{" "}
            <a href="#snackbar">Snackbar</a> saying “Couldn’t update price
            alerts”.
          </p>
        </section>
        <section>
          <h3>Explain availability</h3>
          <p>
            Keep a disabled setting’s current value visible. Explain how to
            enable it nearby, for example “Verify your email to get fare
            alerts”. Use one switch size throughout a settings group.
          </p>
          <div className="bi-pair">
            <Example
              title="Available"
              caption="The off setting is ready to use."
            >
              <Alerts />
            </Example>
            <Example
              title="Unavailable"
              caption="When verification is missing, say how to unlock alerts beside the disabled setting."
            >
              <Alerts disabled />
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose a different control</h3>
          <p>
            Use <a href="#checkbox">Checkbox</a> for an extra reviewed at
            checkout. Use <a href="#radio">Radio</a> when travellers must choose
            one delivery method from several options.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to Price alerts and press Space twice. Each press should update the setting once and leave focus on the switch. If saving fails, restore the last saved value.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Off"
          caption="The thumb sits at the start and shows a cross."
        >
          <Alerts />
        </Example>
        <Example
          title="On"
          caption="The thumb moves to the end and the cross becomes a tick."
        >
          <Alerts on />
        </Example>
      </div>
    ),
    touch:
      "Make the label and switch one tap target across the row. Check that tapping the track, thumb or text toggles exactly once. Keep other settings in separate rows.",
    reader:
      "Listen for “Price alerts, switch, on” and then “off”. Expose the value through the switch state. If saving fails, announce the restored value and offer Retry.",
    contrast: {
      label: "On track against thumb",
      foreground: "switch.track-on-default",
      background: "switch.thumb-default",
      graphic: true,
      sample: <Switch defaultChecked showIcon aria-label="Price alerts" />,
      note: "Check the on track against the thumb. The off track is faint on white, so retain the change in position and the optional symbols.",
    },
  },
  chip: {
    guidelines: (
      <>
        <section>
          <h3>Keep labels short</h3>
          <p>
            Use a recognisable condition such as “Non-stop” or “Free
            cancellation”. Let a row of filters wrap between chips. Use a second
            line for a price or date that helps compare options.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="“Non-stop” names the condition that narrows the results."
            >
              <Chip label="Non-stop" selected />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Flights” repeats the page title without identifying a filter."
            >
              <Chip label="Flights" selected />
            </Example>
          </div>
        </section>
        <Anatomy copy="Put the condition in the label. A leading plane can connect “Non-stop” to flights. Add a second line only when it helps compare filters, such as the lowest fare for each route.">
          <Chip
            leadingIcon="flight"
            label="Non-stop"
            secondaryText="From ₹5,200"
            selected
          />
        </Anatomy>
        <section>
          <h3>Choose the border</h3>
          <p>
            Keep the border on when chips sit on white cards. Turn it off on a
            grey canvas. Selected stays on after a tap. Pressed lasts only while
            the traveller holds the chip.
          </p>
          <div className="bi-pair">
            <Example
              title="On a card"
              caption="A border separates Non-stop from the white card."
            >
              <div className="bi-card">
                <div className="bi-row">
                  <Chip label="Non-stop" />
                </div>
              </div>
            </Example>
            <Example
              title="On the canvas"
              caption="On grey, a check identifies the selected borderless chip."
            >
              <Chip label="Non-stop" selected bordered={false} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose the artwork</h3>
          <p>
            Use one leading icon or image. Choose a circle for an airline logo
            and a square for a destination photo. Keep the written label so the
            meaning survives if the image fails.
          </p>
        </section>
        <section>
          <h3>Separate removal</h3>
          <p>
            Use Removable for applied filters or chosen destinations. The remove
            button replaces the trailing icon. After removal, move focus to the
            next chip or back to the control that added it.
          </p>
          <div className="bi-pair">
            <Example
              title="Filter choice"
              caption="Use a toggle while browsing available filters."
            >
              <Chip label="Non-stop" selected />
            </Example>
            <Example
              title="Applied filter"
              caption="Show a separate close button to clear a filter in the applied set."
            >
              <Chip label="Non-stop" selected onRemove={() => {}} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Size for the row</h3>
          <p>
            Small, medium and large start at 28, 32 and 40 px. Allow a 48 px
            touch target and enough room between rows. Keep the main action and
            remove targets separate.
          </p>
        </section>
        <section>
          <h3>Choose another control</h3>
          <p>
            Use a <a href="#chip-vertical">Vertical chip</a> to stack a photo
            above a label. Use <a href="#checkbox">Checkbox</a> for a longer
            list of options submitted together and <a href="#button">Button</a>{" "}
            to apply the filters.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to a filter and toggle it with Space. For a removable chip, Tab again to reach Remove. After removal, move focus to the next filter or back to the picker.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Two applied filters"
          caption="The filter and its remove button are separate keyboard stops."
        >
          <div className="bi-row">
            <Chip label="Non-stop" size="small" selected onRemove={() => {}} />
            <Chip label="Morning" size="small" selected onRemove={() => {}} />
          </div>
        </Example>
        <Example
          title="One remaining"
          caption="After removing Non-stop, Morning remains available."
        >
          <div className="bi-row">
            <Chip label="Morning" size="small" selected onRemove={() => {}} />
          </div>
        </Example>
      </div>
    ),
    touch:
      "Allow a 48 px touch target even for a 28 px chip. Check the boundary between the label and the remove button so tapping one never activates the other.",
    reader:
      "Expose the pressed value for a filter. Listen for “Remove Non-stop” separately and check that removing it announces the new results count without moving focus to the results.",
    contrast: {
      label: "Selected label on fill",
      foreground: "chip.label-selected-default",
      background: "chip.bg-selected-default",
      sample: <Chip label="Non-stop" selected />,
      note: "Measure the selected label on the tinted fill. Keep the bold label and outline or check as extra selection cues.",
    },
  },
  "chip-vertical": {
    guidelines: (
      <>
        <section>
          <h3>Choose a stack</h3>
          <p>
            Use a row of vertical chips when people compare destinations, travel
            modes or dates. Put the destination name under the photo and the
            comparable detail, such as the nightly rate, on the second line.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Put the date first and the fare below it for both departures."
            >
              <div className="bi-row">
                <ChipVertical
                  leading="none"
                  label="12 Jun"
                  secondaryText="₹5,200"
                />
                <ChipVertical
                  leading="none"
                  label="13 Jun"
                  secondaryText="₹5,800"
                />
              </div>
            </Example>
            <Example
              verdict="Don’t"
              caption="Reversing the second stack makes travellers search for the comparable price."
            >
              <div className="bi-row">
                <ChipVertical
                  leading="none"
                  label="12 Jun"
                  secondaryText="₹5,200"
                />
                <ChipVertical
                  leading="none"
                  label="₹5,800"
                  secondaryText="13 Jun"
                />
              </div>
            </Example>
          </div>
        </section>
        <Anatomy copy="The image identifies the place, the bold line names it and the line below gives the nightly rate. Keep the price attached to its destination as the row scrolls.">
          <ChipVertical
            leading="image"
            image={photo.src}
            label="Goa"
            secondaryText="₹4,200 per night"
          />
        </Anatomy>
        <section>
          <h3>Choose the visual</h3>
          <p>
            Use icons for familiar categories and a photo for a place. Keep the
            name visible even with an image. Use None when a date and price
            already identify the choice.
          </p>
          <div className="bi-pair">
            <Example
              title="Travel mode"
              caption="Pair a familiar plane symbol with the word Flights."
            >
              <ChipVertical label="Flights" icon="flight" leading="icon" />
            </Example>
            <Example
              title="Destination"
              caption="Keep Goa under the photo so the destination is clear even when the image fails."
            >
              <ChipVertical label="Goa" leading="image" image={photo.src} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Line up a row</h3>
          <p>
            Use one size and the same number of text lines across the row. Turn
            on Match image height for icons beside photos. Check the baselines
            with the longest destination name and price.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Match the icon slot to the photo height to align both labels."
            >
              <div className="bi-row">
                <ChipVertical
                  label="Flights"
                  icon="flight"
                  leading="icon"
                  matchImageHeight
                />
                <ChipVertical label="Goa" leading="image" image={photo.src} />
              </div>
            </Example>
            <Example
              verdict="Don’t"
              caption="An unmatched icon slot shifts the label relative to the photo."
            >
              <div className="bi-row">
                <ChipVertical label="Flights" icon="flight" leading="icon" />
                <ChipVertical label="Goa" leading="image" image={photo.src} />
              </div>
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose a selection model</h3>
          <p>
            For one travel mode, group the chips as radio options with one
            selected. For independent filters, use toggle buttons and let
            travellers turn each one off again.
          </p>
        </section>
        <section>
          <h3>Keep one target</h3>
          <p>
            A trailing arrow belongs to the label or the price it qualifies.
            Make the whole chip activate the choice and keep neighbouring touch
            targets separate.
          </p>
        </section>
        <section>
          <h3>Allow removal</h3>
          <p>
            Use the horizontal <a href="#chip">Chip</a> with Type set to
            Removable for applied filters that need a separate remove button.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to an independent category and use Enter or Space. For a single-choice group, provide one tab stop and arrow navigation between the options.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Available date"
          caption="Read the date and price together before choosing."
        >
          <ChipVertical leading="none" label="12 Jun" secondaryText="₹5,200" />
        </Example>
        <Example
          title="Selected date"
          caption="After selection the same date and fare stay in place inside the outline."
        >
          <ChipVertical
            leading="none"
            label="12 Jun"
            secondaryText="₹5,200"
            selected
          />
        </Example>
      </div>
    ),
    touch:
      "Make the image and both lines one target. Leave room between adjacent dates and keep a price arrow within the same target. Check the longest fare at larger text sizes.",
    reader:
      "Announce “12 June, ₹5,200” with its selection state as one item. Ignore decorative images. For a single choice, expose a named radio group with only one checked item.",
    contrast: {
      label: "Selected label on fill",
      foreground: "chip.label-selected-default",
      background: "chip.bg-selected-default",
      sample: (
        <ChipVertical label="Flights" icon="flight" leading="icon" selected />
      ),
      note: "Check the main label on the selected fill. Inspect the second line separately when the stack includes a fare.",
    },
  },
} satisfies Record<string, Guide>;
