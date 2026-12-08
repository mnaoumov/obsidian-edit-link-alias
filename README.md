# Edit Link Alias

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-edit-link-alias)](https://github.com/mnaoumov/obsidian-edit-link-alias/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27edit-link-alias%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/edit-link-alias) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-edit-link-alias?label=Obsidian)](https://github.com/mnaoumov/obsidian-edit-link-alias/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-edit-link-alias)

Edits a link's display text and target in one pop-up, from a command, the context menu or `Alt` + click, in notes, properties and Bases.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/films/alt-click-edit.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-edit-link-alias/HEAD/images/films/alt-click-edit.png"><img src="images/films/alt-click-edit.gif" alt="A link that reads like a file name is Alt-clicked in Live Preview, the pop-up opens on its alias, a new alias is typed, and the link shows it while it still opens the same note" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Change what a link says without hunting for the `|` or the brackets, in wikilinks, markdown links and external links.
- Edit the target and the text together, with note and heading suggestions for an internal target.
- `Alt` + click a link to edit it where it sits, in Reading view, Live Preview and Source mode, on desktop and mobile.
- Links in properties and in Bases tables are edited too, and the YAML stays valid.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/edit-link-alias) and enable it.
2. Open a note with a link in it, hold `Alt` (`Option` on macOS) and click the link.
3. Type the new text in the pop-up and press `Enter`: the link says it, and still opens the same note.

The documentation is an interactive demo vault, with buttons that open a link playground and the editor for you. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-edit-link-alias/), with nothing installed.
2. Running the `Edit Link Alias: Open demo vault` command, on desktop.
3. Downloading `edit-link-alias-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-edit-link-alias/releases).

## Feature tour

### Edit a link's display text

`Edit Link Alias: Edit link alias` asks only for the text a link shows, for the link under the cursor, and leaves its target and its kind alone: a wikilink stays a wikilink, a markdown link stays a markdown link.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Edit link alias: change what a link SAYS" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Edit link alias](https://mnaoumov.dev/obsidian-edit-link-alias/guides/edit-link-alias/), [External links](https://mnaoumov.dev/obsidian-edit-link-alias/guides/external-links/)

### Edit the target and the text together

`Edit Link Alias: Edit link (URL and alias)` opens a two-field pop-up at the link. It opens on the alias with the text selected, since that is the more common edit, and `Tab` moves to the target, where an internal link suggests notes and, after `#`, their headings.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/images/screenshots/screenshot-desktop-4.png"><img src="images/screenshots/screenshot-desktop-4.png" alt="Or edit the target and the label together" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Edit link URL and alias](https://mnaoumov.dev/obsidian-edit-link-alias/guides/edit-link-url-and-alias/)

### `Alt` + click, or the menu

`Alt` + click opens the same pop-up on any link, anywhere on it, whatever the cursor is doing. Obsidian gives `Alt` + click no meaning on a link, so a plain click still opens it and `Ctrl` + click still opens a new tab. Both editors are also in the editor right-click menu, and in the menu a long-press or a Reading-view right-click raises on a link.

More: [Alt + click a link to edit it](https://mnaoumov.dev/obsidian-edit-link-alias/guides/alt-click-a-link-to-edit-it/)

### Links in properties and Bases

A link in a note's properties is written back through the YAML, so the value stays valid. A link shown in a Base is written to the note in its row.

More: [Frontmatter links](https://mnaoumov.dev/obsidian-edit-link-alias/guides/frontmatter-links/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-edit-link-alias/): the demo vault as a website, one guide per feature.
- [Edit link alias](https://mnaoumov.dev/obsidian-edit-link-alias/guides/edit-link-alias/): the alias-only editor, on wikilinks and markdown links.
- [External links](https://mnaoumov.dev/obsidian-edit-link-alias/guides/external-links/): web links, including an address written without `https://`.
- [Edit link URL and alias](https://mnaoumov.dev/obsidian-edit-link-alias/guides/edit-link-url-and-alias/): the two-field editor and its note and heading suggestions.
- [Alt + click a link to edit it](https://mnaoumov.dev/obsidian-edit-link-alias/guides/alt-click-a-link-to-edit-it/): the gesture in every view mode, the menu, and its setting.
- [Frontmatter links](https://mnaoumov.dev/obsidian-edit-link-alias/guides/frontmatter-links/): links in properties and in Bases, and what writing them through the YAML changes.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `edit-link-alias`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-edit-link-alias/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-edit-link-alias/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-edit-link-alias).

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
