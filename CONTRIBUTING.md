# Working on Cosmos

Use Git and Node.js 26 with npm. Run these commands from the repository root.

```sh
nvm install       # reads .nvmrc, skip if Node 26 is already active
npm run setup     # clean install from all three lockfiles, then check the environment
npm run dev       # start the docs site and Storybook together
```

Open the [Cosmos guide](http://localhost:3000/cosmos) or [Storybook](http://localhost:6006). Stop both with Ctrl+C. The combined command builds the tokens and prepares the shared site data once before starting either server. After editing [tokens.json](tokens/tokens.json), restart the command to regenerate both.

To run one server after setup, use `npm run dev --prefix docs-site` or `npm run storybook --prefix storybook`.

## Before opening a pull request

| Command | When to use it |
| --- | --- |
| `npm run doctor` | Check the active Node major, Git and direct dependencies in all three projects. Run `npm run setup` again after a lockfile changes. |
| `npm run tokens:diff` | Review active and retired token JSON against the common ancestor with `origin/main`, including staged and unstaged edits. Fetch main first for a current comparison, or use `npm run tokens:diff -- main` for a local base. |
| `npm run tokens:report` | After rebuilding, review the [token safety report](#reviewing-token-changes) against the branch point. Use `npm run tokens:diff` for the raw JSON changes. |
| `npm run release:plan` | Review the recommended version and consumer impact since the last release tag. Commit token edits first. |
| `npm run release:preview` | Build local ZIPs, a changelog and checksums from committed files. See [the release guide](RELEASING.md) for preparation and publication. |
| `npm run test:tokens` | Verify documented accessors against generated files and type-check examples in the README and [platform guide](docs/platform-usage.md). |
| `npm run docs:tokens` | Refresh the calculated [inventory](docs/token-inventory.md) sections and [semantic mappings](docs/token-mappings.md) after token edits. |
| `npm run build:tokens` | Regenerate tracked platform files after token changes. Review `git diff -- dist/` and commit the outputs with the source. |
| `npm run check:connect` | Check generated icons, parse [Code Connect](storybook/README.md#figma-code-connect), check prop and variant mappings and test the drift checker offline. |
| `npm run test:components` | Build Storybook and compare [component screenshots](#component-screenshots) for all three brands. |
| `npm run check` | Run doctor, strict lint including type checks and a fresh build comparison, linter, token safety and release tests, Code Connect checks and site unit tests. Skipped rules and warnings fail this command. |
| `npm run check:all` | Run the checks above, build Storybook and the static site, then run all Playwright tests including accessibility and screenshots without retries or snapshot updates. |

Install Chromium for Storybook once with `cd storybook && npx playwright install chromium && cd ..`. The site suite uses Chrome on macOS. On Ubuntu 24.04, run `npx playwright install --with-deps chromium` from `docs-site/` once, then `CI=true npm run check:all` from the root. Stop any existing docs server before running the suite. See the [browser test guide](docs-site/README.md#pull-request-checks) for platform baselines and focused runs.

For design changes, read the [design decisions](docs/design-decisions.md) and [component rules](storybook/README.md#component-rules). Describe the impact by brand and include any manual Figma steps in the pull request. Publish changed Code Connect templates manually from `main` after merge.

## Reviewing token changes

Run `npm run build:tokens` and `npm run tokens:report` from the root. The local report compares your working files to the merge base with `origin/main`. To use a different base and save the full tables, run `npm run tokens:report -- main --html /tmp/cosmos.html`. Add `--fail-on-breaking` after the argument separator to return a nonzero exit status for a potential break.

The [Token safety workflow](.github/workflows/token-safety.yml) compares the PR head to its merge base. Check the workflow summary and download the **token-report** artifact for swatches, alias changes, component usage, resolved values and contrast by brand. The lint thresholds follow the [documented exceptions](docs/design-decisions.md#15-azure-contrast-exception-31-following-apple). Plain text pairings from the docs guide have no lint floor.

Review warnings for removed names, type changes and Kotlin constructor changes. A rename appears as a removal and an addition. List replacements and migration steps in the [PR template](.github/pull_request_template.md). Invalid examples, missing accessors, compiler errors and failed [native consumer tests](#native-consumer-checks) fail the check.

## Maintaining the reference

Edit [tokens.json](tokens/tokens.json) and update the handwritten roles, heading counts, component rows and spec links in the [inventory](docs/token-inventory.md). Run `npm run docs:tokens` to regenerate the totals, palette grid, typography scale and [mapping tables](docs/token-mappings.md). Keep the generated block markers intact. Review `git diff -- docs/ dist/` and commit documentation changes with the source.

For changes to [platform examples](docs/platform-usage.md), run `npm run test:tokens`. Write example imports relative to the repository root. Run `npm run lint -- --only docs` to check Markdown links and headings, inventory coverage, generated tables and token references.

## Linting

CI and `npm run check` pair `npm run test:lint:fixtures` with `npm run lint -- --max-warnings 0 --fail-on-skip` so they scan the repository once. Run `npm run test:lint` on its own to test the linter against both the fixtures and the repository.

Use `npm run lint -- --list` for individual rules and `npm run lint -- --only tokens` to focus on one category.

`npm run lint:fix` can update primitive descriptions, token formatting, platform files and ESLint findings. Review the diff. Document any necessary exceptions in [lint.config.mjs](lint.config.mjs) with a specific rule, file or subject and a reason. Stale exceptions fail strict lint.

## Website tests

[Cosmos](.github/workflows/cosmos.yml) runs unit tests, eight functional browser shards, screenshot comparisons and Axe accessibility checks on every PR. Browser failures include traces and screenshot differences in the **cosmos-&lt;job&gt;** artifact for seven days. See the [website test guide](docs-site/README.md#pull-request-checks) for focused commands, debugging and platform baselines.

## Component screenshots

Every pull request runs [Storybook](.github/workflows/storybook.yml) in five parallel Chromium shards on Ubuntu 24.04. To reproduce the first shard, run `npm run test:visual --prefix storybook -- --workers=4 --shard=1/5` after building Storybook. [The suite](storybook/visual/components.spec.ts) loads the built stories for each generated brand, waits for local fonts and images, and captures variant grids and interactions. When adding a component, add representative stories to the list. Include interactions that show important states beyond the grid.

1. Run `npm run test:components` from the root. For a focused rerun against the same build, use `npm run test:visual --prefix storybook -- --grep 'button--hierarchies'`.
2. Inspect expected, actual and diff images in `storybook/playwright-report/index.html` or download the failed shard’s **storybook-visual-&lt;shard&gt;** artifact. Missing Linux references fail CI too. Check the state, brand, font and crop before accepting a change.
3. For an intentional change, rebuild and update only the affected cases with `npm run test:visual --prefix storybook -- --grep 'button--hierarchies' --update-snapshots=changed`. Use `--update-snapshots=missing` for new cases. Review the PNG changes and rerun without the update flag.
4. Commit approved [references](storybook/visual/snapshots) for macOS and Linux with the change. On a Mac, use the CI artifact for Linux. Copy only reviewed actual images to their matching paths under `linux/<brand>/`. Missing references appear in the artifact under `visual/snapshots/linux/`. Existing references in that directory are unchanged on a mismatch.

## Figma drift

**On every PR**, `npm run check:connect` works without credentials. It checks icon generation, parses templates and validates literal selected-instance property reads and enum keys against [reviewed Figma contracts](scripts/figma/components.json). It checks literal `str`, `flag` and `expr` attributes against the exported React props. Dynamic names, nested instance reads and the meaning of mapped values still need review.

**On Mondays at 05:17 UTC or on demand**, [Figma drift](.github/workflows/figma-drift.yml) runs on `main`. A maintainer must add [the Actions secret](https://github.com/ivineel11/mmt-cosmos-design-tokens/settings/secrets/actions) `FIGMA_READ_TOKEN` with only `file_variables:read` and `file_content:read` for the [Cosmos file](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos). [Figma's local variables API](https://developers.figma.com/docs/rest-api/variables-endpoints/) requires a full member of an Enterprise organisation. Select **Actions → Figma drift → Run workflow** on main after setup. Locally, supply the same environment variable through your secret manager and run `npm run figma:drift`. Keep credentials out of Git and PR logs.

The audit makes three GET requests. It reads local variables and [file nodes](https://developers.figma.com/docs/rest-api/file-endpoints/) without publishing or modifying Figma. The JSON report lists differences and informational notes. Exit code 1 indicates drift and 2 indicates an incomplete audit, including missing access.

- Compare primitive values, alias targets and explicit myBiz and Goibibo overrides, including parent collections and modes. Opacity uses percentages in Figma. Springs and their component aliases split into duration and bounce. Typography and shadow styles are outside the variable comparison. Retired colours and component groups that exist only in Figma appear as notes.
- The offline check also compares inventory IDs and variant counts with the Code Connect contracts. The live audit checks connected property names and types, variant options, defaults and counts. For one recorded component or variant per template, it checks root token bindings and layer property references up to nested instance boundaries. This samples bindings across component families. Review other variants manually.
- [Local paint bindings](docs/figma.md#from-a-figma-binding-to-code) appear as notes when they point to the expected semantic role and remain private. Duplicate names, unexpected bindings in exported groups and incorrect alias targets still fail the audit.
- For an intentional contract change, inspect the linked node in the template header and update its matching JSON entry in the same PR. Use the set ID, a representative variant ID (`sample`), sorted options, and layer IDs with property names stripped of Figma's internal suffix. List axes supplied by a parent under `parentVariants`. Check the report again after the change reaches both systems. Never sync variables with Tokens Studio.

## Native consumer checks

Run these separately after `npm run build:tokens`. The Node checks work without either native SDK.

In CI, both native checks wait for the token report job. They run when the PR changes `tokens/`, `dist/`, `build-tokens.mjs`, root `package*.json` files, `scripts/lib/`, `scripts/contracts/` or the Token safety workflow. If Git cannot compare the PR to its merge base, CI runs both checks.

- `npm run test:ios` uses Xcode on macOS to type-check all Swift files and a SwiftUI consumer for iOS 16.
- `npm run test:android` uses Gradle 8.13 on PATH, JDK 17 and Android SDK 35. Set `ANDROID_HOME` to the SDK directory. The fixture compiles the Kotlin files against AndroidX Compose and loads each brand on the JVM.
