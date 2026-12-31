import { Anatomy, Example } from "./GuideExample";
import type { Guide } from "./Accessibility";
import { List, ListItem } from "../../../storybook/src/components/List/List";
import { SegmentedControl } from "../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Tabs } from "../../../storybook/src/components/Tabs/Tabs";

import { MenuSample } from "./VariantSample";
function Views({
  map = false,
  verbose = false,
  style = "neutral",
}: {
  map?: boolean;
  verbose?: boolean;
  style?: "neutral" | "brand" | "tinted";
}) {
  return (
    <div className="bi-stack">
      <SegmentedControl
        aria-label="Hotel results view"
        thumbStyle={style}
        defaultValue={map ? "map" : "list"}
        items={[
          { id: "list", label: "List" },
          { id: "map", label: verbose ? "Show map" : "Map" },
        ]}
      />
      <span>24 stays · Goa · 2 guests</span>
    </div>
  );
}

function HotelTabs({ rooms = false, action = false, updates = false }) {
  return (
    <div className="bi-stack">
      <Tabs
        aria-label="Hotel details"
        defaultValue={rooms ? "rooms" : "overview"}
        items={[
          { id: "overview", label: "Overview" },
          {
            id: "rooms",
            label: action ? "Book now" : "Rooms",
            badge: updates ? { type: "dot" } : undefined,
          },
        ]}
      />
      <strong>{rooms ? "Deluxe room · ₹5,200" : "Sea View Hotel"}</strong>
    </div>
  );
}

function Cabin({ business = false }) {
  return (
    <div className="bi-stack">
      <List selectionMode="single" aria-label="Cabin class" variant="grouped">
        <ListItem
          leading={{ type: "radio" }}
          title="Economy"
          selected={!business}
        />
        <ListItem
          leading={{ type: "radio" }}
          title="Business"
          selected={business}
        />
      </List>
    </div>
  );
}

export const navigationGuides = {
  list: {
    guidelines: (
      <>
        <section>
          <h3>Group by task</h3>
          <p>
            Use a plain list for airport results. Use grouped lists for sections
            such as “Travellers” and “Payment”. Give each group a heading that
            makes sense on its own.
          </p>
          <div className="bi-pair">
            <Example
              title="Plain"
              caption="A flat list keeps airport results easy to scan."
            >
              <div className="bi-stack">
                <List aria-label="Booking">
                  <ListItem
                    title="Indira Gandhi International Airport"
                    supportingText="New Delhi"
                    trailing={{ type: "meta", meta: "DEL" }}
                  />
                  <ListItem
                    title="Dabolim Airport"
                    supportingText="Goa"
                    trailing={{ type: "meta", meta: "GOI" }}
                  />
                </List>
              </div>
            </Example>
            <Example
              title="Grouped"
              caption="Group editable booking details together on a shared surface."
            >
              <div className="bi-stack">
                <List aria-label="Booking" variant="grouped">
                  <ListItem
                    title="Travellers"
                    trailing={{ type: "chevron" }}
                    onPress={() => {}}
                  />
                  <ListItem
                    title="Payment"
                    trailing={{ type: "chevron" }}
                    onPress={() => {}}
                  />
                </List>
              </div>
            </Example>
          </div>
        </section>
        <Anatomy copy="The leading plane identifies the category. Use the title for the route, the next line for the travel date and the trailing chevron for navigation.">
          <div className="bi-stack">
            <List variant="grouped" aria-label="Journey">
              <ListItem
                leading={{ type: "icon", icon: "flight" }}
                title="Delhi to Goa"
                supportingText="12 June · Non-stop"
                trailing={{ type: "chevron" }}
                onPress={() => {}}
              />
            </List>
          </div>
        </Anatomy>
        <section>
          <h3>Lead with the difference</h3>
          <p>
            Put “Indira Gandhi International Airport” in the title, “New Delhi”
            below it and “DEL” at the end. Keep the third line for a detail that
            changes the decision.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Separate the airport, city and code so travellers can scan each column."
            >
              <div className="bi-stack">
                <List aria-label="Booking" variant="grouped">
                  <ListItem
                    title="Indira Gandhi International Airport"
                    supportingText="New Delhi"
                    trailing={{ type: "meta", meta: "DEL" }}
                  />
                </List>
              </div>
            </Example>
            <Example
              verdict="Don’t"
              caption="Combining all three details in the title buries the airport code."
            >
              <div className="bi-stack">
                <List aria-label="Booking" variant="grouped">
                  <ListItem title="Indira Gandhi International Airport, New Delhi (DEL)" />
                </List>
              </div>
            </Example>
          </div>
        </section>
        <section>
          <h3>Give each row one action</h3>
          <p>
            A chevron signals that the row opens another view. A row with a
            trailing button stays static so the button is the only action. Omit
            the chevron on read-only booking details.
          </p>
          <div className="bi-pair">
            <Example
              title="Navigation"
              caption="A chevron tells people the whole row opens traveller details."
            >
              <div className="bi-stack">
                <List aria-label="Booking" variant="grouped">
                  <ListItem
                    title="Travellers"
                    trailing={{ type: "chevron" }}
                    onPress={() => {}}
                  />
                </List>
              </div>
            </Example>
            <Example
              title="Trailing action"
              caption="When Add is the only action, keep the rest of the row static."
            >
              <div className="bi-stack">
                <List aria-label="Booking" variant="grouped">
                  <ListItem
                    title="Travellers"
                    trailing={{ type: "button", label: "Add" }}
                  />
                </List>
              </div>
            </Example>
          </div>
        </section>
        <section>
          <h3>Match the selection</h3>
          <p>
            Lead with <a href="#radio">Radio</a> for one cabin class or{" "}
            <a href="#checkbox">Checkbox</a> for several preferred airlines. Put
            a <a href="#switch">Switch</a> at the end for settings that apply
            immediately.
          </p>
        </section>
        <section>
          <h3>Align mixed content</h3>
          <p>
            Reserve image space when only some rows have thumbnails. Start
            dividers at the text column and omit the final divider. Check long
            names with badges and trailing prices.
          </p>
        </section>
        <section>
          <h3>Keep the group usable</h3>
          <p>
            Use Comfortable on touch screens. For a radio list, set
            selectionMode to single and label the group. The whole row selects
            the option and arrow keys move within the group.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab into a cabin list at the selected row. Press Down to change cabin and Tab to leave. In a list of independent extras, Tab to each row and press Space to toggle it.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Economy selected"
          caption="The Economy row is the entry point to this group."
        >
          <Cabin />
        </Example>
        <Example
          title="Business selected"
          caption="Down moves focus and the selection to Business together."
        >
          <Cabin business />
        </Example>
      </div>
    ),
    touch:
      "Use Comfortable density for touch. Let a tap anywhere on a choice row select it. When a row contains a separate Add button, keep the rest of the row static.",
    reader:
      "Give the list a meaningful name. Check that each row announces its title, relevant details and role once. Verify that a cabin choice is announced as a radio with its position and value.",
    contrast: {
      label: "Title on grouped surface",
      foreground: "list.title-default",
      background: "list.bg-grouped",
      sample: (
        <div className="bi-stack">
          <List aria-label="Booking" variant="grouped">
            <ListItem
              title="Indira Gandhi International Airport"
              supportingText="New Delhi"
              trailing={{ type: "meta", meta: "DEL" }}
            />
          </List>
        </div>
      ),
      note: "Check the row title against the grouped surface. Inspect the smaller city name and the airport code separately.",
    },
  },
  menu: {
    guidelines: (
      <>
        <section>
          <h3>Name the trigger</h3>
          <p>
            Use “Sort flights” for a choice and “Trip options” for commands.
            Give an icon-only trigger a name that identifies the booking it
            affects.
          </p>
          <div className="bi-pair">
            <Example
              title="Single choice"
              caption="“Sort flights” introduces a choice. A check marks the current order."
            >
              <div className="bi-stack">
                <strong>Sort flights</strong>
                <MenuSample variant="sort" />
              </div>
            </Example>
            <Example
              title="Commands"
              caption="“Trip options” introduces independent commands with no persistent selection."
            >
              <div className="bi-stack">
                <strong>Trip options</strong>
                <MenuSample variant="actions" />
              </div>
            </Example>
          </div>
        </section>
        <Anatomy copy="A leading icon helps people scan the commands. Start each label with a verb. Reserve the trailing edge for a check or a submenu arrow, leaving it empty for a direct action like Save trip.">
          <MenuSample variant="nested" />
        </Anatomy>
        <section>
          <h3>Distinguish one choice</h3>
          <p>
            In a sort menu, check only the active order. Choosing “Shortest
            flight” updates the results and closes the menu. Keep the current
            order visible on the results page.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="One check shows that results are ordered by fare."
            >
              <MenuSample variant="sort" />
            </Example>
            <Example
              verdict="Don’t"
              caption="Two checks make the active order unclear."
            >
              <MenuSample variant="sort" both />
            </Example>
          </div>
        </section>
        <section>
          <h3>Order commands</h3>
          <p>
            Start with frequent tasks such as saving or sharing a trip. Put
            “Delete trip” last, after a divider. Confirm an irreversible
            deletion in a separate step.
          </p>
        </section>
        <section>
          <h3>Keep submenus shallow</h3>
          <p>
            Use a submenu for a short second choice such as Share trip → Email.
            Keep it to one level and show the chevron only on items that open
            it.
          </p>
          <div className="bi-pair">
            <Example
              title="Direct command"
              caption="Edit trip acts directly and needs no arrow."
            >
              <MenuSample variant="actions" />
            </Example>
            <Example
              title="Submenu"
              caption="Share trip leads to a choice of channels, so it ends in a chevron."
            >
              <MenuSample variant="nested" />
            </Example>
          </div>
        </section>
        <section>
          <h3>Protect the edges</h3>
          <p>
            Align a text trigger to the start and an overflow trigger to the
            end. Leave room for the panel to open above or below. Check long
            translated labels and comfortable spacing on touch.
          </p>
        </section>
        <section>
          <h3>Restore focus</h3>
          <p>
            Return focus to the trigger after dismissal. If an action removes
            the trigger, move focus to the next booking. For a long searchable
            set of destinations, pair <a href="#input">Input</a> with a{" "}
            <a href="#list">List</a>.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Use Home and End to reach the first and last items. Enter or Space activates the highlighted row. Escape from a submenu returns to its parent, then Escape closes the menu.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Before selection"
          caption="The check marks Lowest fare even while focus moves to another row."
        >
          <MenuSample variant="sort" />
        </Example>
        <Example
          title="After reopening"
          caption="Selecting Shortest flight moves the check there the next time the menu opens."
        >
          <MenuSample variant="sort" shortest />
        </Example>
      </div>
    ),
    touch:
      "Use Comfortable density for touch. Open the next level in the same panel with a Back action. Keep the trigger and last item clear of the screen edge.",
    reader:
      "Check that the trigger announces expanded and collapsed. A sort option should announce its checked state. A disabled command remains discoverable with the arrow keys and announces that it is unavailable.",
    contrast: {
      label: "Check on menu surface",
      foreground: "menu.check-default",
      background: "menu.bg",
      graphic: true,
      sample: <MenuSample variant="sort" />,
      note: "Compare the selection check with the resting menu surface. Keep keyboard focus distinct from this persistent mark.",
    },
  },
  "segmented-control": {
    guidelines: (
      <>
        <section>
          <h3>Switch one view</h3>
          <p>
            Use “List” and “Map” for two presentations of the same hotel
            results. Keep dates, guests and filters when the traveller changes
            views.
          </p>
          <div className="bi-pair">
            <Example
              title="List selected"
              caption="List shows the same 24 stays for two guests."
            >
              <Views />
            </Example>
            <Example
              title="Map selected"
              caption="Map changes how those stays appear while keeping the search intact."
            >
              <Views map />
            </Example>
          </div>
        </section>
        <Anatomy copy="Each label names one view. The thumb sits behind the selected label and slides along the shared track. Keep each segment wide enough for the longest label.">
          <SegmentedControl
            aria-label="Trip type"
            items={[
              { id: "one", label: "One way" },
              { id: "return", label: "Round trip" },
            ]}
          />
        </Anatomy>
        <section>
          <h3>Set a useful default</h3>
          <p>
            Keep exactly one available segment selected. Restore the most recent
            view when possible. Pressing the selected segment leaves the view in
            place.
          </p>
        </section>
        <section>
          <h3>Use parallel labels</h3>
          <p>
            Keep labels short and comparable, such as “One way” and “Round
            trip”. Try the longest translation at the narrowest width. Let icons
            disappear together before shortening labels.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="List and Map are short nouns that describe the two views."
            >
              <Views />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Show map” reads like a command beside the noun List."
            >
              <Views verbose />
            </Example>
          </div>
        </section>
        <section>
          <h3>Choose emphasis</h3>
          <p>
            Start with Neutral for a routine view switch. Use Brand when the
            selected option needs emphasis and Tinted for a lighter outline.
            Keep shape and size consistent within a screen.
          </p>
          <div className="bi-pair">
            <Example
              title="Brand"
              caption="A filled thumb draws attention to the selected view."
            >
              <Views style="brand" />
            </Example>
            <Example
              title="Tinted"
              caption="A lighter fill and outline mark the same selection."
            >
              <Views style="tinted" />
            </Example>
          </div>
        </section>
        <section>
          <h3>Commit once</h3>
          <p>
            While the thumb moves, preview the destination. Apply an expensive
            change only when the selection settles. Give the group an accessible
            name such as “Hotel results view”.
          </p>
        </section>
        <section>
          <h3>Choose another pattern</h3>
          <p>
            Use <a href="#tab">Tabs</a> for distinct sections with their own
            panels. Use <a href="#chip">Chips</a> for filters that can be
            combined and a <a href="#menu">Menu</a> when the options cannot fit.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab once into Hotel results view. Use Right to select Map and Left to return to List. Check that a disabled segment is skipped and Tab leaves the group.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Before Right"
          caption="List is selected when the group receives focus."
        >
          <Views style="brand" />
        </Example>
        <Example
          title="After Right"
          caption="Right moves the thumb and the selection to Map."
        >
          <Views style="brand" map />
        </Example>
      </div>
    ),
    touch:
      "Let someone tap the whole segment as an alternative to dragging. Check both ends of the track with larger text. If labels no longer fit, switch to a menu.",
    reader:
      "Announce a named radio group with one checked option. Check that a drag announces only the settled choice and that changing view preserves the current search.",
    contrast: {
      label: "Label on brand thumb",
      foreground: "segmented-control.brand-label-selected-default",
      background: "segmented-control.brand-thumb-default",
      sample: <Views style="brand" />,
      note: "Compare List with the solid thumb. Check the unselected Map label against the track independently.",
    },
  },
  tab: {
    guidelines: (
      <>
        <section>
          <h3>Keep one context</h3>
          <p>
            Use Primary to move between booking categories such as Flights and
            Hotels. Use Secondary for sections of one hotel, such as Overview,
            Rooms and Reviews.
          </p>
          <div className="bi-pair">
            <Example
              title="Primary · Categories"
              caption="Icons separate the Flights and Hotels booking categories."
            >
              <div className="bi-stack">
                <Tabs
                  type="primary"
                  aria-label="Bookings"
                  items={[
                    { id: "flights", label: "Flights", icon: "flight" },
                    { id: "hotels", label: "Hotels", icon: "hotel" },
                  ]}
                />
              </div>
            </Example>
            <Example
              title="Secondary · Sections"
              caption="Use text alone to divide one hotel into Overview and Rooms."
            >
              <HotelTabs />
            </Example>
          </div>
        </section>
        <Anatomy copy="The label names the panel below. A dot beside Rooms signals an update there. The line under Overview identifies the section currently on screen, even when the other tab has a badge.">
          <HotelTabs updates />
        </Anatomy>
        <section>
          <h3>Keep the order stable</h3>
          <p>
            Start with the most useful section. Keep one tab selected and show
            its matching panel. Preserve each panel’s filters and scroll
            position when people return.
          </p>
        </section>
        <section>
          <h3>Fit the labels</h3>
          <p>
            Use one or two words per tab. Start with Auto and check translations
            on a narrow screen. Use Scrollable when labels need more room,
            keeping the selected tab visible.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Rooms names the section a traveller will see."
            >
              <HotelTabs />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Book now” suggests an immediate transaction instead of a panel."
            >
              <HotelTabs action />
            </Example>
          </div>
        </section>
        <section>
          <h3>Show meaningful updates</h3>
          <p>
            Use a <a href="#badge">Badge</a> for an unread count or a new
            section. Remove a dot after the section opens. Keep the text label
            readable with a 99+ count.
          </p>
          <div className="bi-pair">
            <Example
              title="New information"
              caption="The dot signals an unseen change in Rooms."
            >
              <HotelTabs updates />
            </Example>
            <Example
              title="Section viewed"
              caption="Once Rooms opens, clear the dot and keep the underline."
            >
              <HotelTabs rooms />
            </Example>
          </div>
        </section>
        <section>
          <h3>Pair tabs and panels</h3>
          <p>
            Give the tab list an accessible name. Use a unique idPrefix for each
            group and connect each tab to its panel. Arrow keys move focus so
            people can inspect labels before loading a panel.
          </p>
        </section>
        <section>
          <h3>Keep actions separate</h3>
          <p>
            Use a <a href="#segmented-control">Segmented control</a> for two
            views of the same results. Use a <a href="#button">Button</a> to
            start a booking or submit changes.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to the active tab. Press Right to inspect the next label without switching panels. Press Enter to activate it. Check that Tab reaches the new panel or its first control.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Overview panel"
          caption="Overview stays selected while someone explores the tab labels."
        >
          <HotelTabs />
        </Example>
        <Example
          title="Rooms panel"
          caption="After activation, the underline moves to Rooms and the room price appears."
        >
          <HotelTabs rooms />
        </Example>
      </div>
    ),
    touch:
      "Keep the entire label area tappable. In a scrollable row, reveal the active tab fully after a tap or keyboard change. Check that the first and last tabs can be reached.",
    reader:
      "Give the tab list a name such as “Hotel details”. Check the position and selected state of each tab. Label each panel from its own tab and hide inactive panels from the reading order.",
    contrast: {
      label: "Selected label on canvas",
      foreground: "tab.label-selected-default",
      background: "color.canvas",
      sample: <HotelTabs />,
      note: "Check the selected label on a white canvas. Keep the underline visible as a second way to identify the active panel.",
    },
  },
} satisfies Record<string, Guide>;
