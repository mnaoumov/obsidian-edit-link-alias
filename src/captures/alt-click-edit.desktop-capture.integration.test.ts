/**
 * @file
 *
 * Records the README's hero film: a link that reads like a file name is `Alt` + clicked in Live Preview, the
 * pop-up opens on its alias, a new alias is typed, and the link says it while its target stays the same.
 *
 * It writes PNG frames and a manifest into `demo-films/alt-click-edit/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * The click is a TRUSTED `Alt` click through the harness's `clickElement`, aimed at the link's centre, so it
 * goes through the plugin's real Live Preview path (`Editor.posAtMouse`), as a user's click does.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step puts
 * the note's text back and reopens it in a fresh tab, since a tab's lit back arrow alone fails
 * `encode-demo-films --loop=fail`. The editor is blurred before each still of the note, so no caret blink
 * tells two frames apart, and the caret is parked off the link's line, so Live Preview shows the link
 * decorated.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
// Renamed on purpose: a module-scope `sleep` would shadow the Obsidian runtime global the closures call.
import { setTimeout as sleepInNode } from 'node:timers/promises';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

const PLUGIN_ID = 'edit-link-alias';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'alt-click-edit';

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;
const TEST_TIMEOUT_IN_MILLISECONDS = 600_000;

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 1500;

const POPOVER_SELECTOR = `.obsidian-lib.${PLUGIN_ID}.popover`;
const POPOVER_FIELD_COUNT = 2;

/**
 * What a Live Preview internal link is rendered as.
 */
const LINK_SELECTOR = '.cm-hmd-internal-link';

/**
 * An empty spot in the editor, well below the note's text: where the pointer rests between gestures.
 */
const PARKED_POINTER_X = 900;
const PARKED_POINTER_Y = 550;

const TARGET_NAME = 'Project kickoff 2026-12-07';
const TARGET_PATH = `${TARGET_NAME}.md`;
const NEW_ALIAS = 'the kickoff meeting';

const NOTE_PATH = 'Follow-up.md';
const NOTE_CONTENT = buildNoteContent(`[[${TARGET_NAME}]]`);
const EDITED_NOTE_CONTENT = buildNoteContent(`[[${TARGET_NAME}|${NEW_ALIAS}]]`);

beforeAll(async () => {
  const vault = getTemporaryVault();

  vault.populate({
    [NOTE_PATH]: NOTE_CONTENT,
    [TARGET_PATH]: '# Project kickoff\n\nAgenda, owners and dates.\n'
  });
  await vault.syncToDevice();

  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await pollInObsidian({
    input: { notePath: NOTE_PATH },
    poll({ app, notePath }): boolean {
      return Boolean(app.vault.getFileByPath(notePath));
    },
    start({ app }): void {
      // The vault switcher would show the harness's generated `temp-vault-XXXXXX` name, and the inline title would
      // Repeat the note's heading. A stylesheet hides the title rather than the `showInlineTitle` setting, which a
      // Late config reload turned back on mid-film, so the heading showed twice.
      const style = createEl('style');
      style.textContent = '.workspace-drawer-vault-switcher, .workspace-drawer-header-switcher, .workspace-sidedock-vault-profile { visibility: hidden; } .inline-title { display: none; }';
      document.head.append(style);

      app.workspace.leftSplit.collapse();
      app.workspace.rightSplit.collapse();
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the staged note never reached the vault',
    until: (hasNote: boolean): boolean => hasNote,
    vaultPath: vaultPath()
  });

  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}, TEST_TIMEOUT_IN_MILLISECONDS);

describe('desktop demo film', () => {
  it('alt-click-edit - Alt + click a link and change what it says', async () => {
    await openNoteInFreshTab();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'A link that reads like a file name', hold: 2 });

    await altClickLink();
    await film.shot(await shoot(), { caption: 'Alt + click it: the editor opens on the alias', hold: 2 });

    await typeAlias();
    await film.shot(await shoot(), { caption: 'Type what the link should say', hold: 2 });

    await confirmPopover();
    await blurEditor();
    await film.shot(await shoot(), { caption: 'The link says it, and still opens the same note', hold: 3 });

    await resetNote();
    await openNoteInFreshTab();
    await film.shot(await shoot(), { caption: 'A link that reads like a file name', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(5);
  }, TEST_TIMEOUT_IN_MILLISECONDS);
});

/**
 * `Alt` + clicks the rendered link at its centre, then waits for the pop-up to be fully built.
 *
 * Finding the element and clicking it stay in ONE closure: `clickElement` takes a live renderer node.
 */
async function altClickLink(): Promise<void> {
  await pollInObsidian({
    input: { linkSelector: LINK_SELECTOR, popoverSelector: POPOVER_SELECTOR },
    poll({ popoverSelector }): number {
      return document.body.querySelector(popoverSelector)?.querySelectorAll('input').length ?? 0;
    },
    async start({ app, lib: { clickElement }, linkSelector, obsidianModule }): Promise<void> {
      const linkEl = app.workspace.getActiveViewOfType(obsidianModule.MarkdownView)?.containerEl.querySelector<HTMLElement>(linkSelector);
      if (!linkEl) {
        throw new Error('The rendered link is missing.');
      }
      await clickElement({ element: linkEl, modifiers: ['Alt'] });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the link editor pop-up never opened',
    until: (fieldCount: number): boolean => fieldCount === POPOVER_FIELD_COUNT,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

/**
 * Takes the focus out of the editor, so no caret blink differs between two frames of the same note.
 */
async function blurEditor(): Promise<void> {
  await evalInObsidian({
    callback() {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

/**
 * The note's text around its one link.
 */
function buildNoteContent(link: string): string {
  return `# Follow-up\n\nThe notes from ${link} are ready to share.\n\nNext steps are in the shared plan.\n`;
}

/**
 * Presses the pop-up's OK button and waits for the note to carry the new alias.
 */
async function confirmPopover(): Promise<void> {
  await pollInObsidian({
    input: { editedNoteContent: EDITED_NOTE_CONTENT, notePath: NOTE_PATH, popoverSelector: POPOVER_SELECTOR },
    async poll({ app, editedNoteContent, notePath }): Promise<boolean> {
      const file = app.vault.getFileByPath(notePath);
      return Boolean(file) && (file ? await app.vault.read(file) : '') === editedNoteContent && !document.body.querySelector('.obsidian-lib.popover');
    },
    start({ popoverSelector }): void {
      const okButtonEl = document.body.querySelector(popoverSelector)?.querySelector<HTMLElement>('.ok-button');
      if (!okButtonEl) {
        throw new Error('The pop-up has no OK button.');
      }
      okButtonEl.click();
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the note never carried the new alias',
    until: (isEdited: boolean): boolean => isEdited,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

/**
 * Opens the note in a fresh tab in Live Preview, with the caret on the last line, away from the link, and
 * closes every other tab, so no tab carries a history whose lit back arrow would differ between the first
 * and the last frame.
 */
async function openNoteInFreshTab(): Promise<void> {
  await pollInObsidian({
    input: { linkSelector: LINK_SELECTOR, notePath: NOTE_PATH },
    poll({ app, linkSelector, notePath }): boolean {
      return app.workspace.getActiveFile()?.path === notePath && Boolean(document.querySelector(`.markdown-source-view ${linkSelector}`));
    },
    async start({ app, notePath, obsidianModule }): Promise<void> {
      const file = app.vault.getFileByPath(notePath);
      if (!file) {
        throw new Error(`The note is missing: ${notePath}`);
      }

      const previousLeaves = [...app.workspace.getLeavesOfType('markdown'), ...app.workspace.getLeavesOfType('empty')];
      const leaf = app.workspace.getLeaf('tab');
      await leaf.openFile(file, { active: true, state: { mode: 'source', source: false } });
      for (const previousLeaf of previousLeaves) {
        if (previousLeaf !== leaf) {
          previousLeaf.detach();
        }
      }

      const editor = app.workspace.getActiveViewOfType(obsidianModule.MarkdownView)?.editor;
      editor?.setCursor(editor.lastLine(), 0);
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: `the note never opened with its link decorated: ${NOTE_PATH}`,
    until: (isOpen: boolean): boolean => isOpen,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
  await parkPointer();
  await blurEditor();
}

/**
 * Moves the pointer to an empty spot below the note's text, so the link is never drawn in its hover color:
 * after the `Alt` click the pointer would otherwise still sit on the link, and the last frame would differ
 * from the first.
 */
async function parkPointer(): Promise<void> {
  await evalInObsidian({
    async callback({ lib: { moveMouse }, x, y }): Promise<void> {
      await moveMouse({ x, y });
    },
    input: { x: PARKED_POINTER_X, y: PARKED_POINTER_Y },
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

/**
 * Puts the note's text back, so the last frame is the first.
 */
async function resetNote(): Promise<void> {
  await pollInObsidian({
    input: { noteContent: NOTE_CONTENT, notePath: NOTE_PATH },
    async poll({ app, noteContent, notePath }): Promise<boolean> {
      const file = app.vault.getFileByPath(notePath);
      return (file ? await app.vault.read(file) : '') === noteContent;
    },
    async start({ app, noteContent, notePath }): Promise<void> {
      const file = app.vault.getFileByPath(notePath);
      if (file) {
        await app.vault.modify(file, noteContent);
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the note never returned to its first state',
    until: (isReset: boolean): boolean => isReset,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

/**
 * Types the new alias into the alias field with trusted key presses, one per character, the way
 * `typeIntoEditor` types into an editor. The alias is the pop-up's first field, which it focuses and selects
 * (GH #7), so the typing replaces whatever alias was there.
 */
async function typeAlias(): Promise<void> {
  await pollInObsidian({
    input: { newAlias: NEW_ALIAS, popoverSelector: POPOVER_SELECTOR },
    poll({ popoverSelector }): string {
      return document.body.querySelector(popoverSelector)?.querySelector('input')?.value ?? '';
    },
    async start({ lib: { pressKey }, newAlias, popoverSelector }): Promise<void> {
      const aliasInputEl = document.body.querySelector(popoverSelector)?.querySelector('input');
      if (!aliasInputEl) {
        throw new Error('The pop-up has no alias field.');
      }
      if (document.activeElement !== aliasInputEl) {
        throw new Error('The alias field does not hold the focus.');
      }
      for (const key of newAlias) {
        await pressKey({ key });
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the alias field never showed the typed alias',
    until: (value: string): boolean => value === NEW_ALIAS,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
