import type { ReactNode } from "react";
import {
  CircleCheck,
  CircleX,
  MousePointer2,
  MousePointerClick,
} from "lucide-react";
import type { BrandData } from "@/lib/types";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Icon } from "../../../storybook/src/components/Icon/Icon";
import { Input } from "../../../storybook/src/components/Input/Input";
import { BrandPicker } from "./FoundationControls";
import { GuideTabs } from "./GuideTabs";
import "./button-guide.css";

type ButtonGuideProps = {
  config: string;
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
  overview: ReactNode;
  tokens: ReactNode;
  usage: string;
  interaction: string;
};

export function ButtonGuide({
  config,
  brand,
  onBrand,
  overview,
  tokens,
  usage,
  interaction,
}: ButtonGuideProps) {
  const tabs = [
    { name: "Overview", content: overview },
    {
      name: "Guidelines",
      heading: "Usage guidelines",
      intro: usage,
      content: <Guidelines />,
      reading: true,
    },
    {
      name: "Accessibility",
      heading: "Accessibility",
      intro: interaction,
      content: <Accessibility brand={brand} />,
      reading: true,
    },
    {
      name: "Tokens",
      heading: "Tokens",
      intro: `Values reflect ${brand.name}. Open a token to see where its value comes from or copy it for your platform.`,
      content: tokens,
    },
  ];
  const params = new URLSearchParams(config);
  const tab = params.get("tab");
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
      "#button" + (params.size ? "?" + params : ""),
    );
    window.dispatchEvent(new Event("cosmos:filter"));
  }

  return (
    <>
      <div className="bi-sections">
        <GuideTabs
          prefix="button-guide"
          label="Button documentation"
          className="bi-tabs relative flex w-max"
          results={tabs}
          active={active}
          setActive={select}
        />
      </div>
      {tabs.map(({ name, heading, intro, reading, content }, index) => (
        <div
          key={name}
          id={"button-guide-panel-" + index}
          role="tabpanel"
          aria-labelledby={"button-guide-" + index}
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
                label="Button brand"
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

// Only the Playground is interactive. Describe each example in the caption
// so the sample controls never compete with the page's real controls.
function Example({
  children,
  caption,
  title,
  verdict,
  inverse,
}: {
  children: ReactNode;
  caption: string;
  title?: string;
  verdict?: "Do" | "Don’t";
  inverse?: boolean;
}) {
  const Mark = verdict === "Do" ? CircleCheck : CircleX;
  return (
    <figure>
      <div className="bi-scene" data-inverse={inverse} inert aria-hidden>
        {children}
      </div>
      <figcaption>
        {verdict && (
          <strong data-advice={verdict === "Do" ? "do" : "avoid"}>
            <Mark size={18} aria-hidden />
            {verdict}
          </strong>
        )}
        {title && <strong>{title}</strong>}
        {caption}
      </figcaption>
    </figure>
  );
}

function ButtonHierarchy() {
  return (
    <section>
      <h3>Choose a button hierarchy</h3>
      <p>Choose the main action first. Compare all four styles at Medium.</p>
      <div className="bi-pair bi-hierarchy">
        <Example
          title="Primary · Main action"
          caption="Reserve the solid fill for the main step. At checkout, “Pay ₹6,450” draws attention to the final action and shows the exact amount."
        >
          <div className="bi-card">
            <strong>Flight to Goa</strong>
            <span>14 Mar · 1 adult · Economy</span>
            <div className="bi-actions">
              <Button label="Pay ₹6,450" className="w-full" />
            </div>
          </div>
        </Example>
        <Example
          title="Secondary · Alternative action"
          caption="Use an outline for an alternative to the Primary action. “Save draft” lets the author keep their work private until they choose “Publish”."
        >
          <div className="bi-card">
            <strong>Weekend in Goa</strong>
            <span>Anyone can read this post once you publish it.</span>
            <div className="bi-actions">
              <Button label="Save draft" hierarchy="secondary" />
              <Button label="Publish" />
            </div>
          </div>
        </Example>
        <Example
          title="Tertiary · Supporting action"
          caption="Use a light tint for actions people need to find as they scan rows or cards. Each “Apply” button acts on the coupon beside it."
        >
          <div className="bi-card">
            <div className="bi-item">
              <div>
                <strong>FLY500</strong>
                <span>₹500 off flights</span>
              </div>
              <Button label="Apply" hierarchy="tertiary" />
            </div>
            <div className="bi-item">
              <div>
                <strong>STAY10</strong>
                <span>10% off hotels</span>
              </div>
              <Button label="Apply" hierarchy="tertiary" />
            </div>
          </div>
        </Example>
        <Example
          title="Text · Inline action"
          caption="Use a label alone when the content should draw the eye first. “Edit” sits beside the display name and opens the field in place."
        >
          <div className="bi-card">
            <div className="bi-item">
              <div>
                <span>Display name</span>
                <strong>Sam Rao</strong>
              </div>
              <Button label="Edit" hierarchy="text" />
            </div>
          </div>
        </Example>
      </div>
    </section>
  );
}

function FlightSearch({ competing = false }: { competing?: boolean }) {
  return (
    <div className="bi-card">
      <strong className="flex items-center gap-(--space-xs)">
        Delhi <Icon name="arrow-right" weight={500} /> Goa
      </strong>
      <span>14 Mar · 1 adult · Economy</span>
      <div className="bi-actions">
        <Button
          label="Edit dates"
          hierarchy={competing ? "primary" : "secondary"}
        />
        <Button label="Search flights" />
      </div>
    </div>
  );
}

function ChatConfirmation({ intent }: { intent: "default" | "destructive" }) {
  const deleting = intent === "destructive";
  const action = deleting ? "Delete chat" : "Archive chat";
  return (
    <div className="bi-card">
      <strong>{action}?</strong>
      <span>
        {deleting
          ? "You’ll permanently lose all your messages with Sam."
          : "You can restore your chat with Sam at any time."}
      </span>
      <div className="bi-actions">
        <Button label="Cancel" hierarchy="text" />
        <Button label={action} intent={intent} />
      </div>
    </div>
  );
}

function HotelOffer({ surface }: { surface: "default" | "inverse" }) {
  return (
    <div className="bi-card" data-surface={surface}>
      <strong>15% off hotel stays</strong>
      <span>Use code STAY15 at checkout.</span>
      <div className="bi-actions">
        <Button
          label="Show details"
          hierarchy="secondary"
          surface={surface}
          trailingIcon="chevron-down"
        />
      </div>
    </div>
  );
}

function ProfileForm({ blocked = false }: { blocked?: boolean }) {
  return (
    <div className="bi-card">
      <Input
        label="Email address"
        defaultValue="sam@"
        invalid={!blocked}
        supportingText={
          blocked ? undefined : "Enter an address like sam@example.com."
        }
      />
      <div className="bi-actions">
        <Button label="Save changes" isDisabled={blocked} />
      </div>
    </div>
  );
}

function Cancellation({ vague = false }: { vague?: boolean }) {
  return (
    <div className="bi-card">
      <strong>Cancel booking?</strong>
      <span>You’ll lose your seat and pay a ₹500 cancellation fee.</span>
      <div className="bi-actions">
        <Button label={vague ? "No" : "Keep booking"} hierarchy="text" />
        <Button label={vague ? "Yes" : "Cancel booking"} intent="destructive" />
      </div>
    </div>
  );
}

function ButtonStates() {
  return (
    <section>
      <h3>Button states and feedback</h3>
      <p>
        The same “Book now” button responds differently to a pointer, a
        fingertip and a keyboard. The label stays in place as the state changes.
      </p>
      <div className="bi-samples bi-states">
        <Example
          title="Default"
          caption="Use Default when the action is ready and no one is interacting with it. Here, seats are still available."
        >
          <div data-state="default">
            <Button label="Book now" />
          </div>
        </Example>
        <Example
          title="Hover"
          caption="The fill darkens slightly when a pointer moves over the button. Keep the fare visible without hovering."
        >
          <div data-state="hover">
            <Button label="Book now" />
            <MousePointer2 size={24} strokeWidth={1.5} />
          </div>
        </Example>
        <Example
          title="Pressed"
          caption="The fill darkens further while someone presses the button. End this feedback on release or cancellation."
        >
          <div data-state="pressed">
            <Button label="Book now" />
            <MousePointerClick size={32} strokeWidth={1.5} />
          </div>
        </Example>
        <Example
          title="Focus"
          caption="The ring shows which button the keyboard will activate. Keep the full ring visible until focus moves."
        >
          <div data-state="focus">
            <Button label="Book now" />
          </div>
        </Example>
      </div>
      <h4>Disabled and loading</h4>
      <p>
        Use Disabled when an action is unavailable. Use Loading when someone has
        already started the action and is waiting for a result.
      </p>
      <div className="bi-pair">
        <Example
          title="Disabled"
          caption="When a flight sells out, disable “Book now”. Explain why and offer “Edit dates” so travellers can find another flight."
        >
          <div className="bi-card">
            <strong>This flight is sold out</strong>
            <div className="bi-actions">
              <Button label="Edit dates" hierarchy="secondary" />
              <Button label="Book now" isDisabled />
            </div>
          </div>
        </Example>
        <Example
          title="Loading"
          caption="Keep “Paying” beside the spinner until the payment finishes. Then show a receipt or explain what to do if payment failed."
        >
          <div className="bi-card">
            <strong>Payment in progress</strong>
            <div className="bi-actions">
              <Button label="Paying" isLoading />
            </div>
          </div>
        </Example>
      </div>
      <p>
        In the Playground, use <strong>State</strong> to preview the first five
        states. Set it to Default and turn on <strong>Show Loading</strong> to
        see the spinner. Keep the button in the focus order while it loads.
      </p>
      <h4>States by platform</h4>
      <dl className="bi-platforms">
        <div>
          <dt>Web</dt>
          <dd>
            Show Hover for a mouse or trackpad. A tap goes straight from Default
            to Pressed. Tab moves focus to the button. Enter or Space activates
            it. A disabled button leaves the tab order, so explain why in nearby
            text.
          </dd>
        </div>
        <div>
          <dt>iOS and iPadOS</dt>
          <dd>
            Show Pressed on touch. On iPad, support Hover when a pointer is
            present. Check the focus highlight with Full Keyboard Access.
            VoiceOver should identify unavailable actions as dimmed and announce
            when loading starts.
          </dd>
        </div>
        <div>
          <dt>Android</dt>
          <dd>
            Show Pressed on touch and Hover for a mouse or trackpad. Keep focus
            visible when people navigate with Tab or a directional pad. Check
            that TalkBack distinguishes a disabled action from one that’s
            loading.
          </dd>
        </div>
      </dl>
      <p>
        On the web, <code>isLoading</code> sets <code>aria-busy</code> and
        leaves the button active. On every platform, ignore repeat submissions
        while the request is pending to avoid charging someone twice.
      </p>
    </section>
  );
}

function Guidelines() {
  return (
    <>
      <ButtonHierarchy />
      <section>
        <h3>Give one action priority</h3>
        <p>
          Use at most one Primary button per screen, sheet or dialog. Put it
          last in reading order, after the alternative in a row or below it in a
          stack.
        </p>
        <div className="bi-pair">
          <Example
            verdict="Do"
            caption="Make “Search flights” Primary and “Edit dates” Secondary. Travellers can see which action starts the search."
          >
            <FlightSearch />
          </Example>
          <Example
            verdict="Don’t"
            caption="Two Primary buttons give “Edit dates” as much weight as the search itself."
          >
            <FlightSearch competing />
          </Example>
        </div>
      </section>
      <section className="bi-split">
        <div>
          <h3>Anatomy and labels</h3>
          <p>
            Start with a verb and aim for one to three words in sentence case.
            On a profile form, “Save changes” tells people what happens to their
            edits. “Submit” leaves them guessing.
          </p>
          <p>
            The container holds a label and optional icons. A leading plus can
            clarify “Add member”. A trailing chevron can show that “Continue”
            opens the next step. Leave the icon out if the words do the job.
          </p>
        </div>
        <div className="bi-scene" aria-hidden inert>
          <div className="bi-anatomy">
            <Button label="Add member" size="large" leadingIcon="plus" />
            <span>Container</span>
            <span>Icon</span>
            <span>Label</span>
          </div>
        </div>
      </section>
      <section>
        <h3>Choose a size by platform</h3>
        <p>
          Match the size to the layout. “Save changes” can be Medium in a
          desktop dialog and Large in a mobile footer. It stays Primary in both.
        </p>
        <div className="bi-samples bi-sizes">
          <Example
            title="Small · 32 px"
            caption="Keep repeated actions compact so people can scan a list of coupons and tap “Apply” on one."
          >
            <Button label="Apply" hierarchy="tertiary" size="small" />
          </Example>
          <Example
            title="Medium · 40 px"
            caption="Use this size for forms, cards and dialogs. Place “Save changes” below the profile fields."
          >
            <Button label="Save changes" />
          </Example>
          <Example
            title="Large · 48 px"
            caption="Give “Continue” the full width of a mobile checkout bar so it’s easy to tap."
          >
            <Button
              label="Continue"
              className="w-full"
              size="large"
              trailingIcon="chevron-right"
            />
          </Example>
        </div>
        <dl className="bi-platforms">
          <div>
            <dt>Desktop web</dt>
            <dd>
              Start with Medium. Use Small in compact tables and toolbars.
              Choose Large to align “Search flights” with a 48 px search field.
            </dd>
          </div>
          <div>
            <dt>Mobile web, iOS and Android</dt>
            <dd>
              Use Large for the main action at the bottom of the screen and
              Medium for actions inside cards or sheets. Use Small only when you
              can extend its tap area without overlapping the next row.
            </dd>
          </div>
        </dl>
        <p>
          The examples show minimum heights. Use px on the web, pt on iOS and dp
          on Android. For Small and Medium, extend the tap area to at least 44 ×
          44 CSS px on the web, 44 × 44 pt on iOS or 48 × 48 dp on Android.
        </p>
        <p>
          Let the button grow with its label. Keep the full label on one line,
          including in translation. When two buttons no longer fit side by side,
          stack them and keep both the same size.
        </p>
      </section>
      <section>
        <h3>Choose an intent</h3>
        <p>
          Ask what someone could lose by confirming. Choose the hierarchy
          separately. A Destructive action can be a Text button in a list or the
          Primary button in a confirmation dialog.
        </p>
        <div className="bi-pair">
          <Example
            title="Default · Everyday actions"
            caption="Use Default for everyday tasks like searching, saving or organising content. “Archive chat” hides the conversation but keeps the messages."
          >
            <ChatConfirmation intent="default" />
          </Example>
          <Example
            title="Destructive · Permanent loss"
            caption="Use Destructive when people will lose data, give up a booking or forfeit money. “Delete chat” erases the messages for good."
          >
            <ChatConfirmation intent="destructive" />
          </Example>
        </div>
        <p>
          “Cancel” stays Default in both dialogs because it simply closes them.
          “Cancel booking” is Destructive when it gives up a seat.
        </p>
      </section>
      <section>
        <h3>Match the surface to the background</h3>
        <p>
          Look at the colour directly behind the button. The same Secondary
          action keeps its size, hierarchy and intent when the offer card
          changes from white to navy.
        </p>
        <div className="bi-pair">
          <Example
            title="Default · Light backgrounds"
            caption="Use Default on light pages, forms and cards. “Show details” sits on a white card, so it uses Default even if the page around it is dark."
          >
            <HotelOffer surface="default" />
          </Example>
          <Example
            title="Inverse · Dark backgrounds"
            caption="Use Inverse on dark banners, cards or photos with a dark overlay. On this navy card, “Show details” gets a lighter label, icon and outline."
          >
            <HotelOffer surface="inverse" />
          </Example>
        </div>
        <p>
          Primary buttons use the same fill on both surfaces at rest. On dark
          backgrounds, choose Inverse for its lighter focus ring and dark
          disabled fill.
        </p>
      </section>
      <ButtonStates />
      <section>
        <h3>Help people fix a form</h3>
        <p>
          Keep the button available when someone can correct a field. On
          submission, show what to fix beside the field and keep their edits.
        </p>
        <div className="bi-pair">
          <Example
            verdict="Do"
            caption="Keep “Save changes” active. Show an example of a complete email address beside the field."
          >
            <ProfileForm />
          </Example>
          <Example
            verdict="Don’t"
            caption="Disabling “Save changes” gives no clue that the email address is incomplete."
          >
            <ProfileForm blocked />
          </Example>
        </div>
      </section>
      <section>
        <h3>Name the consequence</h3>
        <p>
          Name both outcomes so people can make a choice even if they can’t see
          the colour difference. Explain any fee before they confirm.
        </p>
        <div className="bi-pair">
          <Example
            verdict="Do"
            caption="Use a Text button for “Keep booking” and a destructive Primary button for “Cancel booking”. Both outcomes are clear."
          >
            <Cancellation />
          </Example>
          <Example
            verdict="Don’t"
            caption="With “No” and “Yes”, travellers have to reread the question to see which action costs ₹500."
          >
            <Cancellation vague />
          </Example>
        </div>
      </section>
      <section>
        <h3>When to use another control</h3>
        <ul className="mt-site-md grid gap-site-sm text-site-lg leading-relaxed text-site-secondary">
          <li>
            Use an inline link to open a destination such as a refund policy.
          </li>
          <li>
            Use a <a href="#chip">Chip</a> to keep a filter like “Non-stop”
            selected.
          </li>
          <li>
            Use a <a href="#switch">Switch</a> when turning on notifications
            takes effect immediately.
          </li>
          <li>
            Use a <a href="#menu">Menu</a> to group commands such as “Rename”,
            “Move” and “Delete”.
          </li>
        </ul>
      </section>
    </>
  );
}

function Accessibility({ brand }: { brand: BrandData }) {
  const contrast = brand.contrastPairs.find(
    (pair) =>
      pair.text.path === "color.text-on-brand" &&
      pair.background.path === "color.control-brand",
  );
  return (
    <>
      <section>
        <h3>Follow the keyboard path</h3>
        <p>
          Press Tab to reach the button, then Enter or Space to activate it.
          Leave 4 px around the button for its focus ring. Check that a sticky
          bar or the edge of a card never hides it.
        </p>
        <div className="bi-pair">
          <Example
            title="Default surface"
            caption="Keep the gap between the focus ring and the button visible on a light card."
          >
            <div data-state="focus">
              <Button label="View details" hierarchy="secondary" />
            </div>
          </Example>
          <Example
            inverse
            title="Inverse surface"
            caption="Use the Inverse button on a dark banner so the label, outline and ring stand out."
          >
            <div data-state="focus">
              <Button
                label="View details"
                hierarchy="secondary"
                surface="inverse"
              />
            </div>
          </Example>
        </div>
        <p>
          When a button opens a dialog, move focus inside. If someone dismisses
          it, return focus to the button that opened it. After a completed
          booking, move focus to the confirmation heading.
        </p>
      </section>
      <section>
        <h3>Make room for touch</h3>
        <p>
          Large already meets the touch target on all three platforms. For Small
          and Medium, extend the area that responds to a tap above and below the
          visible button. Empty space alone won’t register a tap.
        </p>
        <table className="bi-targets">
          <caption>Extra tap area above and below the button, per side</caption>
          <thead>
            <tr>
              <th scope="col">Platform and target</th>
              <th scope="col">Small</th>
              <th scope="col">Medium</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                Web <span>44 × 44 CSS px</span>
              </th>
              <td>6 px</td>
              <td>2 px</td>
            </tr>
            <tr>
              <th scope="row">
                iOS <span>44 × 44 pt</span>
              </th>
              <td>6 pt</td>
              <td>2 pt</td>
            </tr>
            <tr>
              <th scope="row">
                Android <span>48 × 48 dp</span>
              </th>
              <td>8 dp</td>
              <td>4 dp</td>
            </tr>
          </tbody>
        </table>
        <p>
          Leave at least 8 px between visible buttons. Increase the gap if the
          tap areas would overlap. For example, two stacked Small buttons on
          Android need a gap of at least 16 dp to fit both tap areas.
        </p>
      </section>
      <section>
        <h3>Listen with a screen reader</h3>
        <p>
          “Add member” should be announced as one button, with no separate stop
          for the plus icon. Use the visible label as its accessible name.
          Include the consequence in the words so “Cancel booking” makes sense
          without the red fill.
        </p>
        <p>
          Keep focus on the button while it loads. Announce the result, such as
          “Changes saved”. A disabled web button leaves the tab order, so put
          the reason in nearby text that people can reach separately.
        </p>
      </section>
      <section>
        <h3>Check contrast by brand</h3>
        <p>
          Compare the label with its fill and the focus ring with the
          surrounding surface. Try the other brands with the picker above.
        </p>
        {contrast && (
          <div className="bi-contrast">
            <div className="bi-scene" inert aria-hidden>
              <Button label="Save changes" />
            </div>
            <div>
              <strong>
                {brand.name} · Primary · {contrast.ratio.toFixed(2)}:1
              </strong>
              <p>
                The white label on the resting fill{" "}
                {contrast.aa ? "meets" : "falls below"} the{" "}
                <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">
                  WCAG AA minimum of 4.5:1
                </a>{" "}
                for normal text.
                {!contrast.aa &&
                  " Cosmos accepts this colour pair as a brand exception. Flag it in the accessibility review."}
              </p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
