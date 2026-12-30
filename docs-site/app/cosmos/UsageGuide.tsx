import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { directory, type ComponentName } from "./directory";
import type { Settings } from "./examples";

type Guide = {
  node: string | ((values: Settings) => string);
  rows: [string, ReactNode][];
};
const guides: Record<string, Guide> = {
  badge: {
    node: "683-2823",
    rows: [
      [
        "Choose the signal",
        "Use Count for unread trip updates, Dot for a new feature and Text for a status such as “Sold out”. Use words when travellers need the meaning before they act.",
      ],
      [
        "Count consistently",
        "Count items people can find after opening the destination. Hide zero, cap large values at 99+ and update the count when an item is read or removed.",
      ],
      [
        "Clear new indicators",
        "Remove a dot once the traveller has seen the update. If an update still needs action, show what remains in the destination.",
      ],
      [
        "Keep the host readable",
        "Anchor an icon badge at the corner. Place a text badge after the title in a row. Check that “99+” fits without covering the icon or pushing the title off screen.",
      ],
      [
        "Name the update",
        "Give the host an accessible name such as “Trips, 3 unread updates”. Avoid announcing the same count twice. Use accessibilityLabel for a standalone count or dot.",
      ],
      [
        "Choose another control",
        <>
          Use a <a href="#chip">Chip</a> for a filter people can select. Use
          inline text for a cancellation deadline or a fee that needs more than
          a short label.
        </>,
      ],
    ],
  },
  "chip-vertical": {
    node: "592-327",
    rows: [
      [
        "Choose a stack",
        "Use a row of vertical chips when people compare destinations, travel modes or dates. Put the destination name under the photo and the comparable detail, such as the nightly rate, on the second line.",
      ],
      [
        "Choose the visual",
        "Use icons for familiar categories and a photo for a place. Keep the name visible even with an image. Use None when a date and price already identify the choice.",
      ],
      [
        "Line up a row",
        "Use one size and the same number of text lines across the row. Turn on Match image height for icons beside photos. Check the baselines with the longest destination name and price.",
      ],
      [
        "Choose a selection model",
        "For one travel mode, group the chips as radio options with one selected. For independent filters, use toggle buttons and let travellers turn each one off again.",
      ],
      [
        "Keep one target",
        "A trailing arrow belongs to the label or the price it qualifies. Make the whole chip activate the choice and keep neighbouring touch targets separate.",
      ],
      [
        "Allow removal",
        <>
          Use the horizontal <a href="#chip">Chip</a> with Type set to Removable
          for applied filters that need a separate remove button.
        </>,
      ],
    ],
  },
  "phone-input": {
    node: (values) => (values["Show Country"] ? "1026-410" : "1011-900"),
    rows: [
      [
        "Explain the purpose",
        "Use a persistent label such as “Mobile number”. Say where the booking confirmation or verification code will go before asking for the number.",
      ],
      [
        "Start with a country",
        "Use a known traveller preference when available. Show the dial code beside the flag and let the traveller change it. Several countries share +1, so the country name matters in the picker.",
      ],
      [
        "Accept pasted numbers",
        "Let people paste a full international number. For example, pasting +971 50 123 4567 selects the UAE and puts 50 123 4567 in the field. Avoid repeating the country code in a prefix.",
      ],
      [
        "Validate after entry",
        "Wait until blur or submission before showing an error. Preserve the digits and give a correction such as “Enter a 9-digit UAE mobile number”. Explain a missing required number separately.",
      ],
      [
        "Use the right value",
        "Use the national number for display and the validated international value for submission. Read isValid and e164 from onValueChange. Keep real numbers out of shared examples.",
      ],
      [
        "Support keyboards",
        <>
          Keep the country picker first in the tab order and give it a clear
          name. Use a telephone keyboard for the number. Use{" "}
          <a href="#input">Input</a> for booking references and verification
          codes.
        </>,
      ],
    ],
  },
  list: {
    node: "797-4533",
    rows: [
      [
        "Group by task",
        "Use a plain list for airport results. Use grouped lists for sections such as “Travellers” and “Payment”. Give each group a heading that makes sense on its own.",
      ],
      [
        "Lead with the difference",
        "Put “Indira Gandhi International Airport” in the title, “New Delhi” below it and “DEL” at the end. Keep the third line for a detail that changes the decision.",
      ],
      [
        "Give each row one action",
        "A chevron signals that the row opens another view. A row with a trailing button stays static so the button is the only action. Omit the chevron on read-only booking details.",
      ],
      [
        "Match the selection",
        <>
          Lead with <a href="#radio">Radio</a> for one cabin class or{" "}
          <a href="#checkbox">Checkbox</a> for several preferred airlines. Put a{" "}
          <a href="#switch">Switch</a> at the end for settings that apply
          immediately.
        </>,
      ],
      [
        "Align mixed content",
        "Reserve image space when only some rows have thumbnails. Start dividers at the text column and omit the final divider. Check long names with badges and trailing prices.",
      ],
      [
        "Keep the group usable",
        "Use Comfortable on touch screens. For a radio list, set selectionMode to single and label the group. The whole row selects the option and arrow keys move within the group.",
      ],
    ],
  },
  menu: {
    node: (values) => (values.Density === "compact" ? "781-4046" : "781-3973"),
    rows: [
      [
        "Name the trigger",
        "Use “Sort flights” for a choice and “Trip options” for commands. Give an icon-only trigger a name that identifies the booking it affects.",
      ],
      [
        "Distinguish one choice",
        "In a sort menu, check only the active order. Choosing “Shortest flight” updates the results and closes the menu. Keep the current order visible on the results page.",
      ],
      [
        "Order commands",
        "Start with frequent tasks such as saving or sharing a trip. Put “Delete trip” last, after a divider. Confirm an irreversible deletion in a separate step.",
      ],
      [
        "Keep submenus shallow",
        "Use a submenu for a short second choice such as Share trip → Email. Keep it to one level and show the chevron only on items that open it.",
      ],
      [
        "Protect the edges",
        "Align a text trigger to the start and an overflow trigger to the end. Leave room for the panel to open above or below. Check long translated labels and comfortable spacing on touch.",
      ],
      [
        "Restore focus",
        <>
          Return focus to the trigger after dismissal. If an action removes the
          trigger, move focus to the next booking. For a long searchable set of
          destinations, pair <a href="#input">Input</a> with a{" "}
          <a href="#list">List</a>.
        </>,
      ],
    ],
  },
  "segmented-control": {
    node: "765-186",
    rows: [
      [
        "Switch one view",
        "Use “List” and “Map” for two presentations of the same hotel results. Keep dates, guests and filters when the traveller changes views.",
      ],
      [
        "Set a useful default",
        "Keep exactly one available segment selected. Restore the most recent view when possible. Pressing the selected segment leaves the view in place.",
      ],
      [
        "Use parallel labels",
        "Keep labels short and comparable, such as “One way” and “Round trip”. Try the longest translation at the narrowest width. Let icons disappear together before shortening labels.",
      ],
      [
        "Choose emphasis",
        "Start with Neutral for a routine view switch. Use Brand when the selected option needs emphasis and Tinted for a lighter outline. Keep shape and size consistent within a screen.",
      ],
      [
        "Commit once",
        "While the thumb moves, preview the destination. Apply an expensive change only when the selection settles. Give the group an accessible name such as “Hotel results view”.",
      ],
      [
        "Choose another pattern",
        <>
          Use <a href="#tab">Tabs</a> for distinct sections with their own
          panels. Use <a href="#chip">Chips</a> for filters that can be combined
          and a <a href="#menu">Menu</a> when the options cannot fit.
        </>,
      ],
    ],
  },
  slider: {
    node: "811-1622",
    rows: [
      [
        "Define the unit",
        "Label the control “Price per night” or “Maximum fare”. Include the currency in displayed and spoken values. Keep the current amount visible as the thumb moves.",
      ],
      [
        "Set meaningful bounds",
        "Use the available fare range to set the limits. Start with both endpoints selected for an unrestricted range. Set minGap only when the task needs a minimum separation.",
      ],
      [
        "Pick a step",
        "Use Continuous to explore a broad range. Choose Discrete for meaningful increments, such as ₹500. Keep both endpoints reachable and hide ticks when they become crowded.",
      ],
      [
        "Separate preview from search",
        "Update the displayed value during a drag. Use onChangeEnd for a new results request so dragging across several prices triggers one search.",
      ],
      [
        "Check both thumbs",
        "Give each thumb a distinct minimum or maximum name. Tab to each thumb and check the arrow keys, Home and End. Keep the bubble inside the track at both limits.",
      ],
      [
        "Allow precise entry",
        <>
          Pair the slider with labelled <a href="#input">Inputs</a> for exact
          values. Keep the numbers in sync in both directions and explain an
          invalid range beside the fields.
        </>,
      ],
    ],
  },
  switch: {
    node: "731-172",
    rows: [
      [
        "Apply immediately",
        "Use a switch for a preference such as receiving fare alerts. Show the new state as soon as the traveller toggles it. Avoid a second Save action.",
      ],
      [
        "Name the setting",
        "Keep “Price alerts” visible in both states. Put delivery details such as “Email me when the fare drops” below the label. Let the switch communicate on or off.",
      ],
      [
        "Make the row tappable",
        <>
          Place the switch at the trailing edge of a <a href="#list">List</a>{" "}
          row. Make the label and switch one target. Keep links and other
          actions in separate rows.
        </>,
      ],
      [
        "Handle a failed save",
        <>
          Restore the previous value if the update fails. Explain what happened
          and offer a retry, for example with a <a href="#snackbar">Snackbar</a>{" "}
          saying “Couldn’t update price alerts”.
        </>,
      ],
      [
        "Explain availability",
        "Keep a disabled setting’s current value visible. Explain how to enable it nearby, for example “Verify your email to get fare alerts”. Use one switch size throughout a settings group.",
      ],
      [
        "Choose a different control",
        <>
          Use <a href="#checkbox">Checkbox</a> for an extra reviewed at
          checkout. Use <a href="#radio">Radio</a> when travellers must choose
          one delivery method from several options.
        </>,
      ],
    ],
  },
  tab: {
    node: (values) => (values.Type === "secondary" ? "697-59" : "694-2811"),
    rows: [
      [
        "Keep one context",
        "Use Primary to move between booking categories such as Flights and Hotels. Use Secondary for sections of one hotel, such as Overview, Rooms and Reviews.",
      ],
      [
        "Keep the order stable",
        "Start with the most useful section. Keep one tab selected and show its matching panel. Preserve each panel’s filters and scroll position when people return.",
      ],
      [
        "Fit the labels",
        "Use one or two words per tab. Start with Auto and check translations on a narrow screen. Use Scrollable when labels need more room, keeping the selected tab visible.",
      ],
      [
        "Show meaningful updates",
        <>
          Use a <a href="#badge">Badge</a> for an unread count or a new section.
          Remove a dot after the section opens. Keep the text label readable
          with a 99+ count.
        </>,
      ],
      [
        "Pair tabs and panels",
        "Give the tab list an accessible name. Use a unique idPrefix for each group and connect each tab to its panel. Arrow keys move focus so people can inspect labels before loading a panel.",
      ],
      [
        "Keep actions separate",
        <>
          Use a <a href="#segmented-control">Segmented control</a> for two views
          of the same results. Use a <a href="#button">Button</a> to start a
          booking or submit changes.
        </>,
      ],
    ],
  },
  tooltip: {
    node: "881-362",
    rows: [
      [
        "Keep essential details visible",
        "Show the baggage limit and any extra charge beside the fare. Use a tooltip to explain what counts as a cabin bag or where to store it.",
      ],
      [
        "Write a short explanation",
        "Use Plain for one brief thought that fits in two lines. Add information the trigger does not already say. Keep links, buttons and instructions that need a response out of Plain.",
      ],
      [
        "Use Rich for actions",
        "Open Rich on a deliberate press. Give it a clear title and a way to close it. Add a second action only if it offers a distinct choice, such as Skip and Next in a tour.",
      ],
      [
        "Point to the trigger",
        "Choose the side with the most room. Let the bubble flip near a screen edge and keep the caret aimed at the trigger. Check the placement with long translations.",
      ],
      [
        "Support focus and touch",
        "Use a focusable trigger with a meaningful name. Let people move the pointer onto a plain bubble to read it. Keep rich actions keyboard reachable and restore focus when the bubble closes.",
      ],
      [
        "Choose a different surface",
        <>
          Use inline help for required formats and errors. Use a{" "}
          <a href="#menu">Menu</a> for several commands and a{" "}
          <a href="#snackbar">Snackbar</a> to confirm a completed action.
        </>,
      ],
    ],
  },

  button: {
    node: "58-202",
    rows: [
      [
        "Choose a size",
        "Use medium (40 px) in forms and large (48 px) for a mobile checkout. Keep small (32 px) for dense rows and allow extra space for touch.",
      ],
      [
        "Make the choice clear",
        "Pair one primary action with a secondary alternative. In a cancellation dialog, put “Keep booking” before “Cancel booking” and give the latter destructive intent.",
      ],
      [
        "Keep the label visible",
        "Use a short, single-line label. Put a search icon before “Search flights” or an arrow after “Continue”. A spinner appears before both the icon and label.",
      ],
      [
        "Choose the surface",
        "Use inverse on dark banners and photos with a dark overlay. Check the focus ring against the surrounding background.",
      ],
      [
        "When to use another control",
        <>
          Use a link for navigation, a <a href="#switch">Switch</a> for an
          immediate setting and a <a href="#chip">Chip</a> for a filter. Group
          related commands in a <a href="#menu">Menu</a>.
        </>,
      ],
    ],
  },
  checkbox: {
    node: "3250-290",
    rows: [
      [
        "Group related choices",
        "Ask “Who needs a meal?” once above the list. Give each traveller a separate checkbox so people can choose any combination, including none.",
      ],
      [
        "Explain the cost",
        "Leave paid extras unchecked. Put “Add checked baggage” on the first line and the allowance and price below, such as “15 kg · ₹1,200 per traveller”.",
      ],
      [
        "Use mixed for a parent",
        "If two of three travellers are selected, show a dash on “Select all travellers”. Activating it selects all three. Clear the dash as soon as everyone or no one is selected.",
      ],
      [
        "Handle errors",
        "After submission, place a specific correction beside the choice, such as “Accept the fare rules to continue.” Keep the label readable and preserve every other selection.",
      ],
      [
        "Make the row easy to tap",
        <>
          Allow a 48 × 48 px target around the box at every size. Let long
          labels wrap beside the box. When a <a href="#list">List</a> row
          provides the label, make the whole row one target with a single
          accessible name.
        </>,
      ],
      [
        "Choose another control",
        <>
          Use <a href="#radio">Radio</a> for one fare type. Use a{" "}
          <a href="#switch">Switch</a> when turning on price alerts takes effect
          immediately.
        </>,
      ],
    ],
  },
  radio: {
    node: "3255-206",
    rows: [
      [
        "Name the group",
        "Use a fieldset and a short legend such as “Fare type”. Give all options the same group name and each option a distinct submitted value.",
      ],
      [
        "Make costs comparable",
        "Lead with parallel labels such as “Standard” and “Flexible”. Put “Included” and “Free date changes · +₹850” in the descriptions so travellers can compare the upgrade before choosing.",
      ],
      [
        "Choose a safe default",
        "Preselect a fare only if it is an expected, safe choice. For a decision that needs explicit consent, start with no selection. Offer a visible “No preference” option when travellers can opt out.",
      ],
      [
        "Validate together",
        "If a required choice is missing, mark the group’s options invalid and associate one correction with the group, such as “Choose a fare to continue.” Keep the error visible until the traveller chooses.",
      ],
      [
        "Keep one target per option",
        <>
          Reserve 48 × 48 px around each ring. In a <a href="#list">List</a>,
          let the row select the option. Pressing an already selected radio
          keeps it selected.
        </>,
      ],
      [
        "Choose another control",
        <>
          Use <a href="#checkbox">Checkbox</a> for multiple extras. A{" "}
          <a href="#segmented-control">Segmented control</a> works for switching
          between views of the same results.
        </>,
      ],
    ],
  },
  snackbar: {
    node: "637-3233",
    rows: [
      [
        "Name the outcome",
        "Write “Trip removed” or “Could not save trip”. Keep the message to two lines. Add a title only when it identifies the affected trip or booking.",
      ],
      [
        "Match the intent",
        "Use Neutral for a routine update, Info for context and Success for a completed task. Use Caution for a risk and Danger for a failure. State the outcome in words even when the icon is visible.",
      ],
      [
        "Offer one next step",
        "Pair “Trip removed” with “Undo”, or “Could not save trip” with “Retry”. Use Auto to move a long action below the message when it needs more than 40% of the width or the message would reach a third line.",
      ],
      [
        "Allow time to respond",
        "Use Long for messages over 12 words. Hover or keyboard focus pauses the timer, which restarts in full on exit. For an action that needs more time, choose Indefinite and include Close.",
      ],
      [
        "Place above navigation",
        "Leave 16 px on mobile or 24 px on desktop above the safe area, navigation or floating controls. Queue unrelated messages in order. Replace an outdated status when a retry starts.",
      ],
      [
        "Preserve focus",
        <>
          Announce routine feedback through a status region and urgent errors
          through an alert. Keep focus on the triggering control. Support Escape
          to dismiss. Put errors that block submission beside the affected{" "}
          <a href="#input">Input</a>.
        </>,
      ],
    ],
  },
  input: {
    node: "1011-900",
    rows: [
      [
        "Name the value",
        "Use a persistent label such as “Destination”. The label floats when the traveller types or focuses an editable field. Use a placeholder for an example, such as “Goa”, that can disappear after entry.",
      ],
      [
        "Separate units",
        <>
          Keep ₹ in the prefix and accept the amount as digits. Include the
          currency in the accessible label or hint. Use{" "}
          <a href="#phone-input">Phone input</a> for a country code and local
          number.
        </>,
      ],
      [
        "Use icons sparingly",
        "A leading search icon can reinforce a destination field. Give an actionable trailing icon a name such as “Show password”. Clear appears while editing a populated, clearable field and returns focus after clearing it.",
      ],
      [
        "Help people recover",
        "Validate on blur or submission. Keep the entered value, replace the hint with a correction such as “Enter an amount above ₹6,000”, then restore the hint when the value is valid.",
      ],
      [
        "Choose the right input",
        <>
          Use a labelled picker trigger for dates or traveller counts. For a
          short fixed set of fares, show the choices with{" "}
          <a href="#radio">Radio</a>. Keep each typed field to one value on one
          line.
        </>,
      ],
      [
        "Check the layout",
        "Keep the 56 px field height and allow supporting text to wrap below. Try a long city name on a narrow screen and check that the prefix, clear button and trailing icon stay reachable.",
      ],
    ],
  },
  chip: {
    node: "559-2943",
    rows: [
      [
        "Keep labels short",
        "Use a recognisable condition such as “Non-stop” or “Free cancellation”. Let a row of filters wrap between chips. Use a second line for a price or date that helps compare options.",
      ],
      [
        "Choose the border",
        "Keep the border on when chips sit on white cards. Turn it off on a grey canvas. Selected stays on after a tap. Pressed lasts only while the traveller holds the chip.",
      ],
      [
        "Choose the artwork",
        "Use one leading icon or image. Choose a circle for an airline logo and a square for a destination photo. Keep the written label so the meaning survives if the image fails.",
      ],
      [
        "Separate removal",
        "Use Removable for applied filters or chosen destinations. The remove button replaces the trailing icon. After removal, move focus to the next chip or back to the control that added it.",
      ],
      [
        "Size for the row",
        "Small, medium and large start at 28, 32 and 40 px. Allow a 48 px touch target and enough room between rows. Keep the main action and remove targets separate.",
      ],
      [
        "Choose another control",
        <>
          Use a <a href="#chip-vertical">Vertical chip</a> to stack a photo
          above a label. Use <a href="#checkbox">Checkbox</a> for a longer list
          of options submitted together and <a href="#button">Button</a> to
          apply the filters.
        </>,
      ],
    ],
  },
} satisfies Record<ComponentName, Guide>;

export function UsageGuide({
  topic,
  values,
}: {
  topic: string;
  values: Settings;
}) {
  const { node, rows } = guides[topic];
  return (
    <>
      <dl className="bi-usage mt-site-xl">
        {rows.map(([heading, copy]) => (
          <div key={heading}>
            <dt className="font-[570]">{heading}</dt>
            <dd className="max-w-[68ch] text-site-secondary">{copy}</dd>
          </div>
        ))}
      </dl>
      <a
        className="bi-figma"
        href={
          "https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=" +
          (typeof node === "function" ? node(values) : node)
        }
      >
        Open {directory[topic].title} in Figma{" "}
        <ExternalLink size={15} aria-hidden />
      </a>
    </>
  );
}
