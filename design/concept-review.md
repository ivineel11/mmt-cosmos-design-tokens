# Review the three Cosmos directions

> **Direction update · 18 December 2026**
> Use the [Geist study](../taste/vercel-geist/README.md) and [Cosmos preview](http://127.0.0.1:3077/cosmos) for the current visual direction. Lead with documentation and keep travel in booking examples and subtle diagrams. The three illustrated homepages and their creative criteria below are historical explorations.

Open [the comparison page](http://127.0.0.1:3077/concepts). The black toolbar belongs to the review tool. Open the selected concept in a new tab using the arrow at the right to see it on its own.

| Direction | Try this | Watch for |
| --- | --- | --- |
| [A · A world in motion](http://127.0.0.1:3077/concepts/world-in-motion) | Drag the globe, step through flights and switch to night. | Does the route distract you while reading the introduction? |
| [B · Objects of travel](http://127.0.0.1:3077/concepts/objects-of-travel) | Hover over a travel object, then select it. Try the boarding pass on a phone. | Does the connection between a travel object and a design principle make sense on first use? |
| [C · The visual playbook](http://127.0.0.1:3077/concepts/visual-playbook) | Scroll past the landscape and switch the time of day. | How easily can you get from the scene to the design library? |

All three share the lower sections for comparison. Find the primary button colour for Goibibo and copy it. Then switch the button example to Secondary and try its action. Check whether you can find the contrast guide with ⌘K or Ctrl+K. Use the [brief](creative-brief.md) for scoring.

## What works today

The brand panel resolves the primary fill from generated Cosmos data. The separate MakeMyTrip example renders the real Storybook Button with a local interaction. It does not modify a trip. Search covers sections and selected foundation guides. Existing reference pages still live at the site root. The full token explorer and component library are later [milestones](roadmap.md).

The globe projects Natural Earth land polygons from world-atlas onto a Canvas sphere. See [the attribution](../docs-site/public/world-atlas-license.txt). The objects are procedural Three.js meshes with original canvas labels. Without WebGL 2 the controls use Lucide SVGs. The landscape, three identity studies and category covers are original SVGs. Geist and Geist Mono ship through the geist package. No external map service, account, analytics or remote 3D assets are required. The existing documentation layout still requests Rubik for the Goibibo specimen.

## Restart locally

From the repository root, install dependencies on a fresh checkout and build the token outputs.

```sh
npm ci
npm run build:tokens
npm ci --prefix storybook
npm ci --prefix docs-site
npm run dev --prefix docs-site -- --hostname 127.0.0.1 --port 3077
```

Run `npm run test:concepts --prefix docs-site` for the Chrome checks. The runner can start its own server or reuse the local one. Run `npm run build --prefix docs-site` to verify static export. The export contains the exploration routes, so keep it local until the review is complete.
