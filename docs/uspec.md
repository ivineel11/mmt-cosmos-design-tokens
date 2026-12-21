# Component specifications (uSpec)

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

The [component specs](../components/) document APIs, structure, colours, bindings and screen-reader behaviour. Designers and engineers maintain the specs by hand. To regenerate one with [uSpec](https://github.com/redongreen/uSpec), start with a designer’s Figma Desktop export and review the extracted content against the current component.

## Pinned versions

Schema drift between the CLI and the Figma plugin is a known failure mode, so keep these aligned:

| Component | Version |
|------|---------|
| `uspec-skills` CLI | `0.3.2` (recorded in `uspecs.config.json` as `cliVersion`) |
| uSpec Extract Figma plugin | `2.7.0` (recorded in each export's `_meta.pluginVersion`) |
| `_base.json` schema | `1` |

## Agent platform

`environment` in `uspecs.config.json` selects which skills directory the orchestrator dispatches its sub-skills from: `claude-code` -> `.claude/skills/`, `cursor` -> `.cursor/skills/`, `codex` -> `.agents/skills/`. Both the Claude Code and Cursor skill sets are installed here; `environment` is set to `claude-code`.

Switch platforms with `npx uspec-skills install --platform <p>`, which installs the skills but deliberately leaves `environment` untouched — edit that field yourself, or the orchestrator will keep dispatching from the old directory. Only the seven Stage 2 `create-*` skills differ between platform renders, and only in invocation syntax; `create-component-md` and the four `extract-*` skills are byte-identical.

Verify the install at any time with `npx uspec-skills@0.3.2 doctor`. After upgrading the npm package, run `npx uspec-skills update` to re-render the vendored skills for the platform named in `environment` and `references/`. `update` only re-renders the configured platform, so run `npx uspec-skills install --platform cursor` as well to keep the Cursor copy from going stale. All of these are vendored upstream files — never hand-edit them, or the next update will silently discard your changes.

## Generating a spec for a new component

Step 1 is manual and cannot be automated: the [uSpec Extract](https://www.figma.com/community/plugin/1635184425006534227/uspec-extract) plugin runs entirely inside the Figma Desktop sandbox with no network access, and there is no REST API equivalent.

1. In Figma Desktop, select the component set and run **Plugins → uSpec Extract**. Classify each child as constitutive, referenced, or decorative when prompted — generic primitives like icons and spinners are *referenced*. Download `{slug}-_base.json`.
2. Validate and stage the export. This step is deterministic, takes about 200ms, and costs no agent tokens, so use it to catch a bad export before spending anything:

   ```bash
   npx uspec-skills@0.3.2 component-md prepare --base ~/Downloads/{slug}-_base.json --json
   ```

   Check the manifest for `validation.ok: true`, the expected `variantsWalked` count, and the correct variant axes.
3. In a **fresh agent chat** on a high-capacity model, invoke the `create-component-md` skill with `baseJsonPath=~/Downloads/{slug}-_base.json` (in Cursor: `@create-component-md baseJsonPath=...`). Expect 50k–200k tokens for a component of Button's size. Supply human context the geometry cannot convey — which Figma axes are interaction states rather than API props, the intended focus order, and which children are presentational.
4. Cross-check the generated Color and Structure sections against `tokens/tokens.json` and `dist/web/tokens.css`. For Button this caught five real Figma binding defects.

`.uspec-cache/` holds the staged export and per-specialist caches. It is gitignored and regenerated on every run; the `.md` is the only artifact that belongs in version control.

## Scope

Only uSpec's Stage 1 (Markdown generation) is set up. Stage 2 renders spec sections back into Figma as annotation frames, which additionally requires the uSpec Template file published as a library in the MakeMyTrip org plus a `firstrun` skill pass to capture its template component keys. `uspecs.config.json` therefore has no `templateKeys` entry yet. The `create-anatomy`, `create-api`, `create-color`, `create-property`, `create-structure`, `create-voice`, and `create-motion` skills are installed but will not work until that setup is done.

uSpec does not generate a docs site, React components, or Storybook stories. The React components and their stories in `storybook/` are written from these specs by hand.
