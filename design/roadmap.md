# Cosmos delivery roadmap

> **Direction update · 18 December 2026**
> Use the [Geist study](../taste/vercel-geist/README.md) and [Cosmos preview](http://127.0.0.1:3077/cosmos) for the current visual direction. Lead with documentation and keep travel in booking examples and subtle diagrams. The three illustrated homepages and their creative criteria below are historical explorations.

Work on a dedicated branch. Keep the current reference at / and preserve inbound section links during migration. The [creative brief](creative-brief.md) records agreed directions. The next decision after M1 is which visual direction to carry forward.

| Milestone | Deliverable and acceptance check |
| --- | --- |
| M0 · Brief | Record audiences, creative boundaries, source ownership and review criteria. |
| M1 · Concepts | Compare three working directions at /concepts. Each has its own route, proposed mark, original hero, interaction, two or more sections, phone layout, day and night themes and motion controls. Check real links, replay, resizing and keyboard operation. Collect feedback before promoting a concept. |
| M2 · Foundations | Consolidate selected art and navigation. Define site variables, reusable assets, theme persistence, reset, screen-size rules and motion levels. Test the shared header, drawer, command palette and focus restoration. |
| M3 · Homepage | Expand the approved hero into an introduction, foundations, token resolution, interface assembly, brand comparison, directory and footer. Limit complex scroll sequences to two or three. Retire review-only routes from the release build. |
| M4 · Documentation | Build shared article and directory layouts, sticky outline, deep links, responsive navigation and build-time search. Map legacy anchors. Test copy and keyboard navigation. |
| M5 · Foundation articles | Adapt existing guidance and add illustrated decisions and counterexamples. Mark new editorial guidance for owner review. Verify every example against the appropriate tokens. |
| M6 · Tokens | Expose all three tiers, provenance, incoming and outgoing references, usage, contrast, visual and technical views, platform copy and export. Validate names against generated outputs and compare all brands. |
| M7 · Components | Share reusable source with Storybook incrementally, starting with Button, Chip and Input. Preserve Code Connect, handle framework-specific imports and check parity. Add real variant controls, URL state, previews, code and usage. Label experimental options. |
| M8 · Resources | Publish approved onboarding, design and engineering links and curated changes in the build. Keep internal material out of public assets and search. Decide access model and hosting before external distribution. |
| M9 · Release | Run production build, token validation, Storybook, accessibility checks, browser tests, performance measurements and device review. Obtain publication approval. Keep the existing Storybook deployment independent. |

## Engineering decisions

Retain the static Next.js App Router, React, TypeScript and existing CSS tooling. Scope editorial styles separately from the product. Build content from Git and generated data. Keep tokens/tokens.json authoritative. Preserve the shared generator contract, especially all and brands. Author long-form guidance in MDX and derive component content from the Markdown specifications. Do not import Storybook-only blocks into Next pages.

Load specialised code by route. Start with CSS and browser APIs for state changes, SVG for diagrams and Three.js for real-time scenes. Add Motion, GSAP or React Three Fiber where orchestration requires them. Use local fonts and record asset provenance. Ensure an image or illustration remains when WebGL is unavailable. Validate the selected design on actual phones as well as emulated screens.

## Release criteria

Target WCAG 2.2 AA, including keyboard access, focus, zoom, contrast, screen reader behaviour and alternatives to animation. Separate product token exceptions from documentation UI. Test phone, tablet and desktop, both themes, reduced motion, fallback rendering and slow connections. Aim for LCP ≤2.5s, INP ≤200ms and CLS ≤0.1 at the 75th percentile in the field. Target Lighthouse performance ≥90 on the homepage, ≥95 on docs and accessibility ≥95. Record actual results separately. A passing automated check cannot certify accessibility.

Use the existing token build, lint and lint tests. Add production export and browser checks before release. Keep review local until a deployment and audience are expressly chosen.
