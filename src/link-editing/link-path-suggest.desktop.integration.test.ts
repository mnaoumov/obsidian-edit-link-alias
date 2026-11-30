/**
 * @file
 *
 * Integration suite for the URL field's link path suggest: when the link editor popover edits an INTERNAL
 * link, typing into its URL field suggests notes and, after `#`, their headings, and picking one writes it
 * into the field without closing the popover.
 *
 * It runs against a real desktop Obsidian: it creates a target note with a heading and a source note linking
 * to it, `Alt` + clicks the link in Reading view, types `#pick` after the link path in the URL field with
 * trusted key presses, clicks the heading suggestion, confirms, and asserts the source note now links to the
 * heading.
 *
 * Desktop only (`*.desktop.integration.test.ts`): the suggestion list is Obsidian's own `AbstractInputSuggest`
 * popup, whose tap handling on Android has not been verified for a list opened inside this popover.
 *
 * The waiting happens in Node, one short closure per step, for the same reason as the other popover suites:
 * one closure is one transport call, capped at ~30s.
 */

import {
  evalInObsidian,
  pollInObsidian
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  describe,
  expect,
  it
} from 'vitest';

const PLUGIN_ID = 'edit-link-alias';
const TARGET_PATH = 'link-path-suggest-target.md';
const TARGET_LINK_TEXT = 'link-path-suggest-target';
const HEADING = 'Picked heading';
const TARGET_CONTENT = `# Target\n\n## ${HEADING}\n`;
const SOURCE_PATH = 'link-path-suggest-source.md';
const OLD_ALIAS = 'old alias';

/**
 * The link sits on the second line, as in the other click suites, so a line-index bug in the write-back
 * cannot pass unnoticed.
 */
const SOURCE_CONTENT = `intro\n[[${TARGET_LINK_TEXT}|${OLD_ALIAS}]]`;
const EXPECTED_SOURCE_CONTENT = `intro\n[[${TARGET_LINK_TEXT}#${HEADING}|${OLD_ALIAS}]]`;

/**
 * Typed after the link path already in the field. Lowercase, because a trusted key press produces the literal
 * key, and the heading query matches regardless of case.
 */
const TYPED_QUERY = '#pick';

const POPOVER_SELECTOR = `.obsidian-lib.${PLUGIN_ID}.popover`;
const SUGGESTION_ITEM_SELECTOR = '.suggestion-container .suggestion-item';
const POPOVER_FIELD_COUNT = 2;
const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
const TEST_TIMEOUT_IN_MILLISECONDS = 300_000;

describe('Suggest notes and headings in the URL field of an internal link', () => {
  it('suggests the target note\'s headings after # and writes the picked one into the link', async () => {
    try {
      await pollInObsidian({
        input: {
          sourceContent: SOURCE_CONTENT,
          sourcePath: SOURCE_PATH,
          targetContent: TARGET_CONTENT,
          targetPath: TARGET_PATH
        },
        poll({ app, targetPath }): number {
          const targetFile = app.vault.getFileByPath(targetPath);
          return targetFile ? app.metadataCache.getFileCache(targetFile)?.headings?.length ?? 0 : 0;
        },
        async start({ app, lib: { createNote }, sourceContent, sourcePath, targetContent, targetPath }): Promise<void> {
          for (const path of [sourcePath, targetPath]) {
            const existing = app.vault.getAbstractFileByPath(path);
            if (existing) {
              await app.fileManager.trashFile(existing);
            }
          }
          await createNote({ content: targetContent, path: targetPath });
          const sourceFile = await createNote({ content: sourceContent, path: sourcePath });
          await app.workspace.getLeaf(true).openFile(sourceFile, { state: { mode: 'preview' } });
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the target note\'s headings were not cached',
        until: (headingCount: number): boolean => headingCount === 2,
        vaultPath: getTemporaryVault().path
      });

      await pollInObsidian({
        input: { sourcePath: SOURCE_PATH },
        poll({ app, obsidianModule, sourcePath }): boolean {
          const view = app.workspace.getActiveViewOfType(obsidianModule.MarkdownView);
          return view?.file?.path === sourcePath && Boolean(view.containerEl.querySelector('a.internal-link'));
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the rendered link did not appear',
        until: (hasAppeared: boolean): boolean => hasAppeared,
        vaultPath: getTemporaryVault().path
      });

      // Finding the link and clicking it stay in one closure: `clickElement` takes a live renderer node.
      await evalInObsidian({
        async callback({ app, lib: { clickElement }, obsidianModule }): Promise<void> {
          const linkEl = app.workspace.getActiveViewOfType(obsidianModule.MarkdownView)?.containerEl.querySelector<HTMLElement>('a.internal-link');
          if (!linkEl) {
            throw new Error('The rendered link disappeared');
          }
          await clickElement({ element: linkEl, modifiers: ['Alt'] });
        },
        vaultPath: getTemporaryVault().path
      });

      await pollInObsidian({
        input: { popoverSelector: POPOVER_SELECTOR },
        poll({ popoverSelector }): number {
          return document.body.querySelector<HTMLElement>(popoverSelector)?.querySelectorAll('input').length ?? 0;
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the link editor popover did not open',
        until: (fieldCount: number): boolean => fieldCount === POPOVER_FIELD_COUNT,
        vaultPath: getTemporaryVault().path
      });

      /*
       * The URL field is the SECOND input: the alias leads (GH #7). The caret goes to the end of the link path,
       * then the query is typed with trusted key presses, which fire the real `input` events the suggest
       * listens to.
       */
      await evalInObsidian({
        async callback({ lib: { pressKey }, popoverSelector, typedQuery }): Promise<void> {
          const [, urlInputEl] = [...(document.body.querySelector<HTMLElement>(popoverSelector)?.querySelectorAll('input') ?? [])];
          if (!urlInputEl) {
            throw new Error('The link editor popover has no URL field');
          }
          urlInputEl.focus();
          urlInputEl.setSelectionRange(urlInputEl.value.length, urlInputEl.value.length);
          for (const key of typedQuery) {
            await pressKey({ key });
          }
        },
        input: { popoverSelector: POPOVER_SELECTOR, typedQuery: TYPED_QUERY },
        vaultPath: getTemporaryVault().path
      });

      const suggestionTexts = await pollInObsidian({
        input: { heading: HEADING, suggestionItemSelector: SUGGESTION_ITEM_SELECTOR },
        poll({ suggestionItemSelector }): string[] {
          return [...document.body.querySelectorAll<HTMLElement>(suggestionItemSelector)].map((itemEl) => itemEl.textContent);
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the heading suggestion did not appear',
        until: (texts: string[]): boolean => texts.some((text) => text.includes(HEADING)),
        vaultPath: getTemporaryVault().path
      });
      expect(suggestionTexts.some((text) => text.includes(HEADING))).toBe(true);

      await evalInObsidian({
        async callback({ heading, lib: { clickElement }, suggestionItemSelector }): Promise<void> {
          const itemEl = [...document.body.querySelectorAll<HTMLElement>(suggestionItemSelector)].find((el) => el.textContent.includes(heading));
          if (!itemEl) {
            throw new Error('The heading suggestion disappeared');
          }
          await clickElement({ element: itemEl });
        },
        input: { heading: HEADING, suggestionItemSelector: SUGGESTION_ITEM_SELECTOR },
        vaultPath: getTemporaryVault().path
      });

      // The pick fills the field and leaves the popover open.
      const urlValue = await pollInObsidian({
        input: { popoverSelector: POPOVER_SELECTOR },
        poll({ popoverSelector }): null | string {
          const [, urlInputEl] = [...(document.body.querySelector<HTMLElement>(popoverSelector)?.querySelectorAll('input') ?? [])];
          return urlInputEl?.value ?? null;
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the picked heading did not reach the URL field',
        until: (value: null | string): boolean => value?.includes('#') === true && !value.endsWith(TYPED_QUERY),
        vaultPath: getTemporaryVault().path
      });
      expect(urlValue).toBe(`${TARGET_LINK_TEXT}#${HEADING}`);

      await evalInObsidian({
        async callback({ lib: { clickElement }, popoverSelector }): Promise<void> {
          const okButtonEl = document.body.querySelector<HTMLElement>(popoverSelector)?.querySelector<HTMLElement>('.ok-button');
          if (!okButtonEl) {
            throw new Error('The link editor popover has no OK button');
          }
          await clickElement({ element: okButtonEl });
        },
        input: { popoverSelector: POPOVER_SELECTOR },
        vaultPath: getTemporaryVault().path
      });

      const sourceContent = await pollInObsidian({
        input: { sourcePath: SOURCE_PATH },
        async poll({ app, sourcePath }): Promise<string> {
          const sourceFile = app.vault.getFileByPath(sourcePath);
          return sourceFile ? await app.vault.read(sourceFile) : '';
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
        timeoutMessage: 'the source note was not rewritten',
        until: (content: string): boolean => content === EXPECTED_SOURCE_CONTENT,
        vaultPath: getTemporaryVault().path
      });
      expect(sourceContent).toBe(EXPECTED_SOURCE_CONTENT);
    } finally {
      await evalInObsidian({
        async callback({ app, sourcePath, targetPath }): Promise<void> {
          for (const path of [sourcePath, targetPath]) {
            const existing = app.vault.getAbstractFileByPath(path);
            if (existing) {
              await app.fileManager.trashFile(existing);
            }
          }
        },
        input: { sourcePath: SOURCE_PATH, targetPath: TARGET_PATH },
        vaultPath: getTemporaryVault().path
      });
    }
  }, TEST_TIMEOUT_IN_MILLISECONDS);
});
