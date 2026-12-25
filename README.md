# Install Casebook

**Catch broken GitHub download links before you publish a release.**

[**Download the offline checker**](https://github.com/thetophatstudio-source/install-casebook/releases/download/v0.1.0-beta/Install-Casebook.html) · [Report a broken download](https://github.com/thetophatstudio-source/install-casebook/issues/new?template=download.md) · [Use the test cases](#reuse-the-tests)

Open the downloaded HTML file in your browser. Choose **Check my link**, paste the link from your installation guide and select the files you plan to release. The checker compares filenames on your computer. No installation, account, uploads or telemetry.

## Why this matters

A GitHub `/releases/latest/download/` link follows the latest release. The filename at the end stays exactly as written. A rename can break every copy of that link.

In [Neovim’s Linux installation guide](https://github.com/neovim/neovim/issues/32232), the new name appeared one release early. Here is how the two filenames compare against the published checksum lists.

| Download filename | [v0.10.3](https://github.com/neovim/neovim/releases/tag/v0.10.3) | [v0.10.4](https://github.com/neovim/neovim/releases/tag/v0.10.4) |
| --- | --- | --- |
| `nvim-linux64.tar.gz` | Listed | Missing |
| `nvim-linux-x86_64.tar.gz` | Missing | Listed |

Try **Real releases** to switch between these versions, or choose **Play** for three short puzzles. The checker only compares names. It cannot verify live availability, the contents of a file or its safety.

## Try it on a release you maintain

1. In **Check my link**, paste a GitHub latest-download link from your instructions.
2. Enter the owner and repository that produced your release files, such as `example/widget`.
3. Click **Choose local files** and select every file you plan to publish. The page reads names only. You can also paste one filename per line. Use the final names, including any changes made by your release process.
4. Confirm the list is complete, then click **Check filename**. If a name is missing, correct the documentation or release name and check again. Try a deliberate typo to see how the checker handles a mismatch.

If the check helped you fix a link or gave a false alarm, [share what happened](https://github.com/thetophatstudio-source/install-casebook/issues/new?template=feedback.md).

## Replay two public reports

Run `node replay.js` for six comparisons with no network access. The source URLs, reported links, historical filename lists and expected results are in `replays.json`.

- [Neovim #32232](https://github.com/neovim/neovim/issues/32232) describes an installation guide that used the next Linux archive name too early. Switch from [v0.10.3](https://github.com/neovim/neovim/releases/tag/v0.10.3) to [v0.10.4](https://github.com/neovim/neovim/releases/tag/v0.10.4) to see both names exchange places. Each comparison covers the full set of names in that release's checksum table. Extra uploads and automatically generated archives are outside the comparison.
- [Fizzy CLI #103](https://github.com/basecamp/fizzy-cli/issues/103) lists nine downloadable files in a follow-up. The suggested Debian link contains an extra platform name. The corrected name matches the list but remains version-specific.

These snapshots show what the checker would report on the named lists. They do not establish whether a URL works today or whether the projects use Install Casebook.

## Run the command-line checker

With Node.js 20 or later, run `node cli.js example.json`. The sample intentionally reports a mismatch and exits with code 1. Replace the four fields with your own values. Use `node cli.js -` to supply the same JSON on standard input. No package installation is needed.

- `repo` identifies the project that produced your file list, in owner/repository form.
- `link` is one literal GitHub HTTPS download URL of the form [documented by GitHub](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases).
- `files` holds exact filenames from one release that will be marked latest. Use final published names, one string per file, without directories.
- `complete` must be true only if you have the whole list for that repository and release. The checker cannot verify this claim.

| Result | Meaning | Exit |
| --- | --- | --- |
| match | Exact filename listed | 0 |
| fragile | Listed, with a possible three-part version in a moving link | 0 |
| mismatch | Missing from the confirmed list | 1 |
| unknown | Insufficient evidence, tag-specific link or unsupported input | 2 |

Invalid JSON and file errors also exit 2. A release workflow should show unknown separately from a missing file. No requests are sent, no scripts are parsed or executed, and no claim is made about live availability, platform suitability, contents or safety. A version-shaped number may describe a dependency. Review warnings by hand.

## Reuse the tests

Load `cases.json` as an array. Each entry has a stable `id`, a title, an optional source and two independent records, `example` and `control`. Pass each record's `input` to your checker and compare its verdict to `expected`. A control can be fragile because the filename still matches. You can use just the JSON and the MIT notice. You do not need our JavaScript.

The reference checker compares repository names without regard to case. It accepts the literal path `/releases/latest/download/<filename>`, drops a query or fragment, decodes the filename once and compares its case exactly. A standalone v1.2.3 or 1.2.3 pattern separated by dots, hyphens, underscores or plus signs triggers the advisory. Input with unsupported characters or template markers can return unknown. Supply resolved names. This is a narrow comparison, not a URL validator.

Run `node build.js` after editing the JSON, checker or HTML template to rebuild the offline demo. Run `node test.js` to check the pairs through both the function and CLI, replay the historical comparisons and exercise the demo with simulated controls.

## Where the cases came from

- [Tealdeer #459](https://github.com/tealdeer-rs/tealdeer/issues/459) documents a language archive requested with an extra region. The maintainer released patches.
- [Fizzy CLI #103](https://github.com/basecamp/fizzy-cli/issues/103) includes a proposed Debian download whose filename contained an extra platform segment. The follow-up gives the corrected name.
- [Plugin catalog #1619](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/issues/1619) distinguishes a moving link with a stale version from a link fixed to a release tag.

The names in `cases.json` are fictional. A null source marks a synthetic boundary test. Historical inventories are kept separately in `replays.json`.

## Contribute

No coding required. [Suggest a public example](https://github.com/thetophatstudio-source/install-casebook/issues/new?template=download.md) with the expected name and the filename you saw. Leave out secrets, private links, logs and installer commands. We welcome corrections and clearer explanations.

For a new test, pair a distinct failure with a matching example in [cases.json](cases.json). Rebuild the demo and run the tests before submitting a pull request. Keep the suite offline and dependency-free.

Released under the [MIT license](LICENSE).
