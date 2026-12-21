# Releasing Cosmos tokens

One stable version covers the web, SwiftUI and Compose outputs. A [GitHub Release](https://github.com/ivineel11/mmt-cosmos-design-tokens/releases) with its matching `vX.Y.Z` tag is the published record. The root package stays private. Storybook and the docs site have separate versions.

## Upgrade an app

Choose a published tag, read its migration section and save the current version for rollback. Download the platform ZIP and `SHA256SUMS.txt` from the same release. Compare the hash with its line in the file, for example with `shasum -a 256 cosmos-v0.1.0-ios.zip`. To verify all assets together on Linux, run `sha256sum -c SHA256SUMS.txt` in the download directory.

| Archive suffix | Install the complete contents |
| --- | --- |
| `-web.zip` | Replace the CSS and TypeScript modules together. Import the CSS once and retain the app's brand selection. |
| `-ios.zip` | Replace all Swift files in the target, including the brand, motion and line-height helpers. |
| `-android.zip` | Replace all Kotlin files in the Cosmos tokens package, including brand and motion helpers. |

Extract to an empty directory first. Replace the old generated folder so stale symbols cannot survive. Apply the migrations, build the app and check the affected screens for each supported brand. Commit the version, checksum and consumer changes together.

## Decide the version

Use Node 22, Git with `archive --mtime` support and `unzip`. Run `npm run setup` on a fresh checkout. Start from current main on a release branch with committed token and platform changes. Fetch the complete history and tags before planning.

```sh
git fetch origin main --tags
npm run release:plan
npm run release:preview
```

The first candidate uses the existing root version `0.1.0`. After that the planner compares HEAD against the highest stable `vX.Y.Z` tag. It requires that tag to be an ancestor. The largest change wins, even during 0.x.

| Minimum | Examples | From 0.1.0 |
| --- | --- | --- |
| Major | Removed or renamed tokens, removed brands, incompatible types or exported signatures, Kotlin brand constructor changes | 1.0.0 |
| Minor | Added tokens, brands or public platform identifiers | 0.2.0 |
| Patch | Compatible value, alias, description, retirement inventory or generated implementation changes | 0.1.1 |
| None | No changes to the token files or platform outputs | Skip the release |

The [token safety checks](CONTRIBUTING.md#reviewing-token-changes) cover generated token APIs. Review helper functions and behavioural changes manually. Raise the proposed increment when needed with `-- --version 1.0.0` on the plan, preview and prepare commands. Use a single patch, minor or major step. Downgrades, skipped versions and prereleases are rejected.

## Prepare a release PR

1. Review the preview in `release-bundles/vX.Y.Z/`. Each preview contains three ZIPs from committed `dist/`, the current changelog entry and SHA-256 checksums. After the first release it also includes a full HTML comparison with prior values, aliases, contrast and migration guidance. The changelog summarises large diffs.
2. Write `releases/vX.Y.Z.md` for every major release. The planner includes this Markdown verbatim under **Migration**. For other releases the file is optional. Describe the affected brands, the old and replacement identifiers for each platform, any manual steps and the expected result. Review every breaking change in the HTML report. If a role disappears without a replacement, explain what the consumer should do.
3. Run `npm run release:prepare`, then `npm run check`. Preparation regenerates the [changelog](CHANGELOG.md) from the last tag and updates the root package and lockfile. Put edits in the migration file so they survive regeneration. Commit these files together. Preparation creates no tag.
4. Open a PR. Inspect the **Token release** check and download the **cosmos-release** artifact. The workflow verifies the candidate against the committed source and generated file trees. If another token change lands, update the branch, commit any regenerated outputs and prepare again. Merge after review.

For example, a change to compact list spacing could use the following migration.

> Replace `--space-md` with `--space-xs` in CSS, `tokens.space.md` with `tokens.space.xs` in TypeScript and `CosmosTokens.spaceMd` with `CosmosTokens.spaceXs` in Swift and Kotlin. The gap drops from 16 to 8 across all brands. Check compact list rows after rebuilding.

## Publish from main

Open **Actions → Token release → Run workflow**. Select `main`, enter the reviewed version without the leading v and leave **Publish** unchecked for a final verification. A blank version previews the automatic recommendation. Confirm the summary and inspect the artifact.

Run the workflow again with the same version and **Publish** checked. Only this manual job gets repository write permission. It uses the built-in GitHub token, checks the checksums, verifies the tip of main and rejects an existing tag. GitHub creates the tag at the tested commit and uploads the files. Verify the published tag, notes and asset downloads.

If an upload fails, inspect the draft release and tag before retrying. Discard an incomplete unpublished draft only after checking its contents. Never move a published tag or overwrite its assets.

## Roll back

- **In an app**, restore the last known good bundle and revert its associated migration as one change. Rebuild and retest the affected brands before deploying.
- **In Cosmos**, document the affected versions and advise consumers to pin the last known good release. Revert the faulty source change on a new branch, regenerate `dist/`, run the checks and release a new version. Follow the planner's classification. Removing a newly published identifier can itself be breaking.
- Keep existing release URLs and checksums stable. If a workflow stopped before publication, confirm whether any tag exists before starting a new release cycle.
