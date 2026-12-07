# Edit Link Alias

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-edit-link-alias)](https://github.com/mnaoumov/obsidian-edit-link-alias/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27edit-link-alias%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/edit-link-alias) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-edit-link-alias?label=Obsidian)](https://github.com/mnaoumov/obsidian-edit-link-alias/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-edit-link-alias)

Changing what a link *says* in [Obsidian](https://obsidian.md/) means editing the raw link text by hand — finding the `|` in a wikilink or the right pair of brackets in a markdown link, in the middle of a sentence, without breaking either. In Reading view you cannot do it at all without switching modes.

This plugin edits the link under your cursor through a small pop-up: **Edit link alias** changes just the display text, and **Edit link (URL and alias)** changes the target and the text together. Both work on wikilinks, markdown links, external links, links in a note's properties and links in Bases tables, from the Command Palette, the right-click menu, or `Alt` + clicking the link itself, in Reading view, Live Preview and Source mode.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="Links that read like file names and raw URLs" width="600"></a>

<details>
<summary>More screenshots</summary>

<div>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Edit link alias: change what a link SAYS" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-3.png"><img src="images/screenshots/screenshot-desktop-3.png" alt="...and the target never moved: Obsidian Help" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-4.png"><img src="images/screenshots/screenshot-desktop-4.png" alt="Or edit the target and the label together" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-5.png"><img src="images/screenshots/screenshot-desktop-5.png" alt="Alt-click any link to edit it where it sits" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-mobile-1.png"><img src="images/screenshots/screenshot-mobile-1.png" alt="Links that read like file names and raw URLs" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-mobile-2.png"><img src="images/screenshots/screenshot-mobile-2.png" alt="Edit link alias: change what a link SAYS" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-mobile-3.png"><img src="images/screenshots/screenshot-mobile-3.png" alt="...and the target never moved: Obsidian Help" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-mobile-4.png"><img src="images/screenshots/screenshot-mobile-4.png" alt="Or edit the target and the label together" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-mobile-5.png"><img src="images/screenshots/screenshot-mobile-5.png" alt="Long-press a link to reach it from the menu" width="270"></a>
</div>

</details>

<!-- markdownlint-enable MD033 -->

## Demo vault

**The documentation is a demo vault.** Every feature has a note that explains what it does and why you would want it, with links of every kind already in place to edit.

**[Start reading here](<./demo-vault/00 Start.md>)** — it is plain markdown, so it works on `GitHub` with nothing installed.

A copy of the vault ships with every release. You can access it via any of the following:

1. Running the `Edit Link Alias: Open demo vault` command, on desktop. The command is not available on mobile, so use the next option there.
2. Downloading `edit-link-alias-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-edit-link-alias/releases). It unzips into a single `edit-link-alias-demo-vault-<version>` folder.
3. Browsing its source in [`demo-vault/`](./demo-vault/README.md) in this repository.

## What it does

- **Edit a link's display text** without hunting for the `|` or the brackets. [01 Edit link alias](<./demo-vault/01 Edit link alias.md>)
- **Edit the target and the text together**, in one two-field pop-up. For an internal link the target field suggests notes and, after `#`, their headings. [03 Edit link URL and alias](<./demo-vault/03 Edit link URL and alias.md>)
- **`Alt` + click a link to edit it** — in Reading view, Live Preview and source mode, on desktop and mobile. It opens on the alias with the text selected, since that is the more common edit, and `Tab` moves to the URL. `Alt` + click is used because Obsidian gives it no meaning on a link, so nothing you already do changes. [04 Alt click a link to edit it](<./demo-vault/04 Alt click a link to edit it.md>)
- **External links** work the same way, including an address written without `https://`, such as `www.example.com`. [02 External links](<./demo-vault/02 External links.md>)
- **Links in properties** are editable too, written back through the frontmatter so the value stays valid YAML — with the two consequences that follow from that. That includes a link shown in a **Base**, which is written to the note in its row. [05 Frontmatter links](<./demo-vault/05 Frontmatter links.md>)

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Edit Link Alias` differs |
| --- | --- | --- |
| [`Better Link Clicker`](https://community.obsidian.md/plugins/better-link-clicker) | Plain click shows a Live Preview link as raw markdown to edit in place; confirms before creating a missing note | Same goal, different UI: a pop-up for the alias and the target; plain click still navigates; also Reading view and properties |
| [`Better Links`](https://community.obsidian.md/plugins/better-links) | Pop-up on plain click in the editor for the text and the target; open, copy and delete actions; note and heading suggestions for the target | Same goal: pop-up link editing; opens on `Alt` + click, so plain click still navigates; also Reading view, properties and Bases; no quick actions |
| [`F2 Quick Rename`](https://community.obsidian.md/plugins/ftwo-quick-rename) | `F2` renames the note, an embed or the link under the cursor; edits an external link's URL and title; properties panel | Covers part of it: link editing only, for every link kind; no file renaming or properties panel |
| [`MM Clean Links`](https://community.obsidian.md/plugins/mm-clean-links) | Live Preview click places the cursor, double-click selects the link text; capitalizes external link titles | Same goal, different UI: a pop-up instead of selecting raw text; no title formatting |
| [`Smart Links and Tags`](https://community.obsidian.md/plugins/smart-links-and-tags) | Dialog for a markdown link's text and URL, from a hover button or a command, with Remove link; paste menu; `@` note mentions; tag picker | Covers part of it: also wikilinks, properties and Reading view; no paste menu, mentions or tags |

Last searched for similar plugins on 2026-11-21.

## Installation

The plugin is available in [the official Community Plugins repository](https://community.obsidian.md/plugins/edit-link-alias).

### Beta versions

To install the latest beta release of this plugin (regardless if it is available in [the official Community Plugins repository](https://community.obsidian.md) or not), follow these steps:

1. Ensure you have the [BRAT plugin](https://community.obsidian.md/plugins/obsidian42-brat) installed and enabled.
2. Click [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-edit-link-alias).
3. An Obsidian pop-up window should appear. In the window, click the `Add plugin` button once and wait a few seconds for the plugin to install.

## Debugging

By default, debug messages for this plugin (id: `edit-link-alias`) are hidden.

If you need to enable them, refer to the [documentation](https://mnaoumov.dev/obsidian-lib/guides/debugging/).

## Changelog

All notable changes to this project will be documented in the [CHANGELOG](./CHANGELOG.md).

## Contributing

Contributions are welcome — see [CONTRIBUTING](./CONTRIBUTING.md) to get set up.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-edit-link-alias/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Edit Link Alias: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-edit-link-alias/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
