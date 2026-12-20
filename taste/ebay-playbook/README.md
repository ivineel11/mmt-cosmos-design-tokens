# How Playbook guides a reader

Open [the editable canvas](index.html) locally. Press 1 to fit everything or 0 for actual size. The first tile uses a local, Git-ignored comparison image. Remove source.png before sharing. The remaining pieces work independently of it.

## Three levels of information

1. The [homepage](https://playbook.ebay.com/) introduces the system with a 164px headline at 1440px, a short explanation and a large film. The editorial scale belongs to the introduction.
2. The [design system index](https://playbook.ebay.com/design-system) answers “Where should I go?” A 72px title and one paragraph lead to six categories. The pictures carry the colour. Labels stay below them, so readers can scan names without decoding the drawings. Two categories showed locks in the public view.
3. The [token directory](https://playbook.ebay.com/design-system/tokens) exposes a nested topic tree. A [component article](https://playbook.ebay.com/design-system/components/cta-button) adds a version and local section links. The article moves from purpose and anatomy to options, behaviour, examples and specifications. Global, topic and in-page navigation each answer a different question.

## What the browser reveals

The public index HTML contains Next.js App Router bundles for a shared layout and a dynamic category page, scoped class names consistent with CSS Modules, and thumbnail URLs on images.prismic.io. The category pictures are delivered as images. The SVGs in this study are original substitutes. Public output alone cannot establish the editorial workflow, hosting provider or how design tokens become production CSS.

| Dark index | 1440px desktop | 390px phone |
| --- | --- | --- |
| Global navigation | Text links and round tools | Menu and round tools |
| Outer margin | 32px | 16px |
| View control | Right of the introduction | Full width underneath |
| Category grid | Three columns, 24px gap | Two columns, 12px gap |

These are viewport samples. The exact breakpoint was not measured. The palette strip estimates area across the index, grouping artwork by dominant fill. Font weights are computed CSS values. The browser loaded Market Sans 400 and 700 even where CSS requested 600. DM Sans has a real 600, so line lengths and weight differ slightly. The looping preview repeats a measured 300ms entrance with an added pause and reset. Pressed, focus and disabled tool samples are illustrative.

## Applying this to Cosmos

Keep a stable link for each token family. Let the index switch between illustrated tiles and a compact list using the same records. On a colour detail page, start with a usage example, then show how a component token resolves through a semantic alias to a primitive. Put the web, iOS and Android names next to that chain. That lets a designer check intent and an engineer copy the implementation value from the same page.
