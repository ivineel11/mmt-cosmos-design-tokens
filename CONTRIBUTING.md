# Working on Cosmos

Use Git and Node.js 22 with npm. Run these commands from the repository root.

```sh
nvm install       # reads .nvmrc, skip if Node 22 is already active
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
| `npm run tokens:report` | After rebuilding, review the [token safety report](README.md#token-safety) against the branch point. Use `npm run tokens:diff` for the raw JSON changes. |
| `npm run test:tokens` | Verify documented accessors against generated files and type-check the README examples. |
| `npm run build:tokens` | Regenerate tracked platform files after token changes. Review `git diff -- dist/` and commit the outputs with the source. |
| `npm run check:connect` | Check generated icon templates and parse [Code Connect](storybook/README.md#figma-code-connect) offline. No Figma access token is needed. |
| `npm run check` | Run doctor, strict lint including type checks and a fresh build comparison, linter and token safety tests, Code Connect checks and site unit tests. Skipped rules and warnings fail this command. |
| `npm run check:all` | Run the checks above, build Storybook and the static site, then run all Playwright tests including accessibility and screenshots without retries or snapshot updates. |

The full suite uses Chrome on macOS. On Ubuntu 24.04, run `npx playwright install --with-deps chromium` from `docs-site/` once, then `CI=true npm run check:all` from the root. Stop any existing docs server before running the suite. See the [browser test guide](docs-site/README.md#pull-request-checks) for platform baselines and focused runs.

For design changes, read the [design decisions](README.md#major-design-decisions) and [component rules](storybook/README.md#component-rules). Describe the impact by brand and include any manual Figma steps in the pull request. Publish changed Code Connect templates manually from `main` after merge.


## Native consumer checks

Run these separately after `npm run build:tokens`. CI runs them on token pipeline changes. The Node checks work without either native SDK.

- `npm run test:ios` uses Xcode on macOS to type-check all Swift files and a SwiftUI consumer for iOS 16.
- `npm run test:android` uses Gradle 8.13 on PATH, JDK 17 and Android SDK 35. Set `ANDROID_HOME` to the SDK directory. The fixture compiles the Kotlin files against AndroidX Compose and loads each brand on the JVM.
