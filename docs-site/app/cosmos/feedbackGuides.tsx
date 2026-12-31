import { Anatomy, Example } from "./GuideExample";
import type { Guide } from "./Accessibility";
import { Badge } from "../../../storybook/src/components/Badge/Badge";
import { Icon } from "../../../storybook/src/components/Icon/Icon";
import { Snackbar } from "../../../storybook/src/components/Snackbar/Snackbar";
import { TooltipBubble } from "../../../storybook/src/components/Tooltip/Tooltip";

function Inbox({ count, dot = false }: { count?: number; dot?: boolean }) {
  return (
    <span className="bi-badge">
      <Icon name="bell" size="1.75rem" />
      <Badge type={dot ? "dot" : "count"} count={count} />
    </span>
  );
}

function Baggage({ hiddenLimit = false }) {
  return (
    <div className="bi-stack">
      <div className="bi-row">
        <TooltipBubble
          label={
            hiddenLimit ? "Only 7 kg included" : "Stow it above your seat."
          }
        />
      </div>
      <div className="bi-row">
        <Icon name="info" />
      </div>
      <strong className="text-center">
        {hiddenLimit ? "Cabin bag" : "Cabin bag · 7 kg"}
      </strong>
    </div>
  );
}

export const feedbackGuides = {
  badge: {
    guidelines: (
      <>
        <section>
          <h3>Choose the signal</h3>
          <p>
            Use Count for unread trip updates, Dot for a new feature and Text
            for a status such as “Sold out”. Use words when travellers need the
            meaning before they act.
          </p>
          <div className="bi-pair">
            <Example
              title="Count · Unread items"
              caption="Three unread updates are waiting behind the bell."
            >
              <Inbox count={3} />
            </Example>
            <Example
              title="Dot · New activity"
              caption="A dot signals something new without promising a specific count."
            >
              <Inbox dot />
            </Example>
          </div>
        </section>
        <Anatomy copy="The host names the subject. The badge adds a short fact about it. Put “Confirmed” after the booking name and let the pill grow to fit the word.">
          <div className="bi-card">
            <div className="bi-item">
              <strong>Goa stay</strong>
              <Badge
                type="text"
                label="Confirmed"
                intent="success"
                emphasis="subtle"
              />
            </div>
          </div>
        </Anatomy>
        <section>
          <h3>Count consistently</h3>
          <p>
            Count items people can find after opening the destination. Hide
            zero, cap large values at 99+ and update the count when an item is
            read or removed.
          </p>
          <div className="bi-pair">
            <Example
              title="Above the cap"
              caption="Cap the display at 99+ to protect the icon."
            >
              <Inbox count={120} />
            </Example>
            <Example
              title="Inbox clear"
              caption="When the last update is read, remove the count entirely."
            >
              <Inbox count={0} />
            </Example>
          </div>
        </section>
        <section>
          <h3>Clear new indicators</h3>
          <p>
            Remove a dot once the traveller has seen the update. If an update
            still needs action, show what remains in the destination.
          </p>
        </section>
        <section>
          <h3>Keep the host readable</h3>
          <p>
            Anchor an icon badge at the corner. Place a text badge after the
            title in a row. Check that “99+” fits without covering the icon or
            pushing the title off screen.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="“Sold out” explains why the fare cannot be booked."
            >
              <div className="bi-card">
                <div className="bi-item">
                  <strong>Economy</strong>
                  <Badge type="text" label="Sold out" intent="danger" />
                </div>
              </div>
            </Example>
            <Example
              verdict="Don’t"
              caption="A red dot leaves the traveller guessing whether seats are available."
            >
              <div className="bi-card">
                <div className="bi-item">
                  <strong>Economy</strong>
                  <Badge type="dot" />
                </div>
              </div>
            </Example>
          </div>
        </section>
        <section>
          <h3>Name the update</h3>
          <p>
            Give the host an accessible name such as “Trips, 3 unread updates”.
            Avoid announcing the same count twice. Use accessibilityLabel for a
            standalone count or dot.
          </p>
        </section>
        <section>
          <h3>Choose another control</h3>
          <p>
            Use a <a href="#chip">Chip</a> for a filter people can select. Use
            inline text for a cancellation deadline or a fee that needs more
            than a short label.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Tab to the notifications button once. Opening it should reveal the counted updates. The badge must never create a second stop or have a separate click action.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Unread"
          caption="Name the host “Notifications, 3 unread updates” while the count is visible."
        >
          <Inbox count={3} />
        </Example>
        <Example
          title="Read"
          caption="Once read, remove both the badge and the unread phrase from the name."
        >
          <Inbox count={0} />
        </Example>
      </div>
    ),
    touch:
      "Let the whole host respond to a tap, including the area under the badge. Try a 99+ count beside the next action and check that neither target is covered.",
    reader:
      "Read the update once through its host. For a standalone dot or count supply an accessibility label that explains the subject. Announce the actual count when the display is capped.",
    contrast: {
      label: "Strong brand label",
      foreground: "badge.label-strong-brand",
      background: "badge.bg-strong-brand",
      sample: <Badge type="text" intent="brand" label="New" />,
      note: "Compare the short label with the strong brand fill. Put important fare restrictions in the surrounding text as well.",
    },
  },
  snackbar: {
    guidelines: (
      <>
        <section>
          <h3>Name the outcome</h3>
          <p>
            Write “Trip removed” or “Could not save trip”. Keep the message to
            two lines. Add a title only when it identifies the affected trip or
            booking.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Identify what changed so the traveller knows which action succeeded."
            >
              <Snackbar message="Trip removed" />
            </Example>
            <Example
              verdict="Don’t"
              caption="“Done” gives no indication of what changed."
            >
              <Snackbar message="Done" />
            </Example>
          </div>
        </section>
        <Anatomy copy="Use the optional title to identify the booking. Put the result in the message and reserve the action for a single next step. Here, Undo restores the removed stay.">
          <Snackbar
            title="Goa stay"
            message="Removed from trips"
            action={{ label: "Undo" }}
          />
        </Anatomy>
        <section>
          <h3>Match the intent</h3>
          <p>
            Use Neutral for a routine update, Info for context and Success for a
            completed task. Use Caution for a risk and Danger for a failure.
            State the outcome in words even when the icon is visible.
          </p>
          <div className="bi-pair">
            <Example title="Success" caption="Confirm that the trip was saved.">
              <Snackbar
                message="Trip saved"
                intent="success"
                appearance="tinted"
              />
            </Example>
            <Example
              title="Danger"
              caption="Name the failed operation and offer a retry."
            >
              <Snackbar
                message="Could not save trip"
                appearance="tinted"
                intent="danger"
                action={{ label: "Retry" }}
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Offer one next step</h3>
          <p>
            Pair “Trip removed” with “Undo”, or “Could not save trip” with
            “Retry”. Use Auto to move a long action below the message when it
            needs more than 40% of the width or the message would reach a third
            line.
          </p>
          <div className="bi-pair">
            <Example
              title="Inline"
              caption="A short Undo action fits beside the outcome."
            >
              <Snackbar message="Trip removed" action={{ label: "Undo" }} />
            </Example>
            <Example
              title="Stacked"
              caption="Move a longer action below the message to leave room for both."
            >
              <Snackbar
                message="Fare changed"
                action={{ label: "Compare fares" }}
                layout="stacked"
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Allow time to respond</h3>
          <p>
            Use Long for messages over 12 words. Hover or keyboard focus pauses
            the timer, which restarts in full on exit. For an action that needs
            more time, choose Indefinite and include Close.
          </p>
        </section>
        <section>
          <h3>Place above navigation</h3>
          <p>
            Leave 16 px on mobile or 24 px on desktop above the safe area,
            navigation or floating controls. Queue unrelated messages in order.
            Replace an outdated status when a retry starts.
          </p>
        </section>
        <section>
          <h3>Preserve focus</h3>
          <p>
            Announce routine feedback through a status region and urgent errors
            through an alert. Keep focus on the triggering control. Support
            Escape to dismiss. Put errors that block submission beside the
            affected <a href="#input">Input</a>.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Leave focus on the action that triggered the message. Tab to Undo or Close, check that the timer pauses, then press Escape. If focus was inside, return it to the original control.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Confirmation"
          caption="A short confirmation needs no extra tab stop."
        >
          <Snackbar message="Trip saved" intent="success" />
        </Example>
        <Example
          title="Indefinite action"
          caption="When Undo needs more time, keep the message visible and offer Close."
        >
          <Snackbar
            message="Trip removed"
            action={{ label: "Undo" }}
            duration="indefinite"
            showClose
          />
        </Example>
      </div>
    ),
    touch:
      "Keep the action and Close targets separate. Place the bar above bottom navigation and the safe area. Test the stacked layout with larger text and the keyboard open.",
    reader:
      "Use a polite status for routine updates and an alert for urgent failures. Listen for one announcement when a message appears. Keep a blocking correction next to the affected field.",
    contrast: {
      label: "Inverse message",
      foreground: "snackbar.label-inverse-neutral",
      background: "snackbar.bg-inverse-neutral",
      sample: <Snackbar message="Trip removed" />,
      note: "Check the message against the inverse fill. Check any action label and status icon separately.",
    },
  },
  tooltip: {
    guidelines: (
      <>
        <section>
          <h3>Keep essential details visible</h3>
          <p>
            Show the baggage limit and any extra charge beside the fare. Use a
            tooltip to explain what counts as a cabin bag or where to store it.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Keep the 7 kg allowance visible. Use the bubble to explain storage."
            >
              <Baggage />
            </Example>
            <Example
              verdict="Don’t"
              caption="Hiding the 7 kg limit in the bubble makes an essential restriction easy to miss."
            >
              <Baggage hiddenLimit />
            </Example>
          </div>
        </section>
        <Anatomy copy="The caret connects the bubble to the help icon. Keep the trigger visible while the tip is open. In a rich bubble, use a short title for the subject and a separate line for the explanation.">
          <div className="bi-stack justify-items-center px-site-xs">
            <TooltipBubble
              type="rich"
              title="Cabin bag"
              message="Store it in the overhead bin."
              showClose
            />
            <Icon name="info" />
          </div>{" "}
        </Anatomy>
        <section>
          <h3>Write a short explanation</h3>
          <p>
            Use Plain for one brief thought that fits in two lines. Add
            information the trigger does not already say. Keep links, buttons
            and instructions that need a response out of Plain.
          </p>
          <div className="bi-pair">
            <Example
              verdict="Do"
              caption="Add a useful detail about where to put the bag."
            >
              <TooltipBubble label="Stow it above your seat." />
            </Example>
            <Example
              verdict="Don’t"
              caption="Repeating the trigger label adds nothing."
            >
              <TooltipBubble label="Cabin baggage" />
            </Example>
          </div>
        </section>
        <section>
          <h3>Use Rich for actions</h3>
          <p>
            Open Rich on a deliberate press. Give it a clear title and a way to
            close it. Add a second action only if it offers a distinct choice,
            such as Skip and Next in a tour.
          </p>
          <div className="bi-pair">
            <Example
              title="Plain · Explanation"
              caption="A short explanation can disappear when focus moves."
            >
              <TooltipBubble label="One bag fits above your seat." />
            </Example>
            <Example
              title="Rich · Action"
              caption="Use a titled bubble for a deliberate acknowledgement."
            >
              <TooltipBubble
                type="rich"
                title="Cabin baggage"
                message="One bag fits above your seat."
                primaryAction={{ label: "Got it" }}
                showClose
              />
            </Example>
          </div>
        </section>
        <section>
          <h3>Point to the trigger</h3>
          <p>
            Choose the side with the most room. Let the bubble flip near a
            screen edge and keep the caret aimed at the trigger. Check the
            placement with long translations.
          </p>
        </section>
        <section>
          <h3>Support focus and touch</h3>
          <p>
            Use a focusable trigger with a meaningful name. Let people move the
            pointer onto a plain bubble to read it. Keep rich actions keyboard
            reachable and restore focus when the bubble closes.
          </p>
        </section>
        <section>
          <h3>Choose a different surface</h3>
          <p>
            Use inline help for required formats and errors. Use a{" "}
            <a href="#menu">Menu</a> for several commands and a{" "}
            <a href="#snackbar">Snackbar</a> to confirm a completed action.
          </p>
        </section>
      </>
    ),
    keyboard:
      "Focus the trigger to read a plain explanation. Press Escape without moving focus. For Rich, activate the trigger and use Tab to reach its actions. Return focus on dismissal.",
    examples: (
      <div className="bi-pair">
        <Example
          title="Description"
          caption="Keep focus on the trigger while plain text is visible."
        >
          <TooltipBubble label="Stow it above your seat." />
        </Example>
        <Example
          title="Dialog"
          caption="Give the rich dialog a title and a reachable Close control."
        >
          <TooltipBubble
            type="rich"
            title="Cabin baggage"
            message="One bag fits above your seat."
            primaryAction={{ label: "Got it" }}
            showClose
          />
        </Example>
      </div>
    ),
    touch:
      "Give the help trigger its own tap area beside the label. Open actionable help on a deliberate tap, leave room for dismissal and check the caret near both screen edges.",
    reader:
      "Name the trigger for the subject, such as “Cabin baggage”. Associate plain text as its description. For rich content, verify that the dialog title and actions are announced on opening.",
    contrast: {
      label: "Light action label",
      foreground: "tooltip.primary-label-light",
      background: "tooltip.bg-light",
      sample: (
        <TooltipBubble
          type="rich"
          title="Cabin baggage"
          message="One bag fits above your seat."
          primaryAction={{ label: "Got it" }}
          surface="light"
        />
      ),
      note: "Compare “Got it” with the light bubble. Check the message and Close icon separately on each surface.",
    },
  },
} satisfies Record<string, Guide>;
