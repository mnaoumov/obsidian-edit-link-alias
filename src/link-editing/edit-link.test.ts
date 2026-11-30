import type { ParseLinkResult } from '@mnaoumov/obsidian-lib/parse-link';
import type { PopoverAnchor } from '@mnaoumov/obsidian-lib/popovers/popover-anchor';
import type {
  App,
  TextComponent
} from 'obsidian';

import { generateRawMarkdownLink } from '@mnaoumov/obsidian-lib/link';
import { LinkPathInputSuggest } from '@mnaoumov/obsidian-lib/link-path-input-suggest';
import { prompt } from '@mnaoumov/obsidian-lib/modals/prompt';
import { editFieldsInPopover } from '@mnaoumov/obsidian-lib/popovers/field-popover';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  createEditParsedLinkUrlAndAliasInPopover,
  editParsedLinkAlias
} from './edit-link.ts';

vi.mock('@mnaoumov/obsidian-lib/link', () => ({
  generateRawMarkdownLink: vi.fn()
}));

vi.mock('@mnaoumov/obsidian-lib/link-path-input-suggest', () => ({
  LinkPathInputSuggest: vi.fn()
}));

vi.mock('@mnaoumov/obsidian-lib/modals/prompt', () => ({
  prompt: vi.fn()
}));

vi.mock('@mnaoumov/obsidian-lib/popovers/field-popover', () => ({
  editFieldsInPopover: vi.fn()
}));

const SOURCE_PATH = 'folder/source.md';

const mockGenerateRawMarkdownLink = vi.mocked(generateRawMarkdownLink);
const mockLinkPathInputSuggest = vi.mocked(LinkPathInputSuggest);
const mockPrompt = vi.mocked(prompt);

const mockEditFieldsInPopover = vi.mocked(editFieldsInPopover);

function createMockApp(): App {
  return strictProxy<App>({});
}

function createParsedLink(overrides: Partial<ParseLinkResult> = {}): ParseLinkResult {
  return {
    endOffset: 20,
    isEmbed: false,
    isExternal: false,
    isFileUrl: false,
    isWikilink: true,
    raw: '[[target|old alias]]',
    startOffset: 0,
    url: 'target',
    ...overrides
  };
}

describe('editParsedLinkAlias', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should prompt with the current alias as the default value', async () => {
    mockPrompt.mockResolvedValue(null);

    await editParsedLinkAlias({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ alias: 'current' }),
      sourcePath: SOURCE_PATH
    });

    expect(mockPrompt).toHaveBeenCalledWith(
      expect.objectContaining({
        defaultValue: 'current',
        title: 'Edit link alias'
      })
    );
  });

  it('should prompt with the url as the default value when there is no alias', async () => {
    mockPrompt.mockResolvedValue(null);

    await editParsedLinkAlias({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ url: 'target' }),
      sourcePath: SOURCE_PATH
    });

    expect(mockPrompt).toHaveBeenCalledWith(
      expect.objectContaining({ defaultValue: 'target' })
    );
  });

  it('should not apply a replacement when the prompt is cancelled', async () => {
    mockPrompt.mockResolvedValue(null);
    const applyReplacement = vi.fn();

    await editParsedLinkAlias({
      app: createMockApp(),
      applyReplacement,
      parsedLink: createParsedLink(),
      sourcePath: SOURCE_PATH
    });

    expect(mockGenerateRawMarkdownLink).not.toHaveBeenCalled();
    expect(applyReplacement).not.toHaveBeenCalled();
  });

  it('should rebuild the link preserving its flags and apply the replacement', async () => {
    mockPrompt.mockResolvedValue('new alias');
    mockGenerateRawMarkdownLink.mockReturnValue('[[target|new alias]]');
    const applyReplacement = vi.fn();

    await editParsedLinkAlias({
      app: createMockApp(),
      applyReplacement,
      parsedLink: createParsedLink({
        hasAngleBrackets: true,
        isEmbed: true,
        isWikilink: true,
        title: 'the title',
        url: 'target'
      }),
      sourcePath: SOURCE_PATH
    });

    expect(mockGenerateRawMarkdownLink).toHaveBeenCalledWith({
      alias: 'new alias',
      isEmbed: true,
      isWikilink: true,
      shouldUseAngleBrackets: true,
      title: 'the title',
      url: 'target'
    });
    expect(applyReplacement).toHaveBeenCalledWith('[[target|new alias]]');
  });

  it('should default the flags for a plain external link', async () => {
    mockPrompt.mockResolvedValue('visit');
    mockGenerateRawMarkdownLink.mockReturnValue('[visit](https://example.com)');
    const applyReplacement = vi.fn();

    await editParsedLinkAlias({
      app: createMockApp(),
      applyReplacement,
      parsedLink: createParsedLink({
        alias: 'click here',
        isExternal: true,
        isWikilink: false,
        raw: '[click here](https://example.com)',
        url: 'https://example.com'
      }),
      sourcePath: SOURCE_PATH
    });

    expect(mockGenerateRawMarkdownLink).toHaveBeenCalledWith({
      alias: 'visit',
      isEmbed: false,
      isWikilink: false,
      shouldUseAngleBrackets: false,
      title: '',
      url: 'https://example.com'
    });
  });
});

describe('createEditParsedLinkUrlAndAliasInPopover', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should open the popover at the given anchor, pre-filled with the current url and alias', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);
    const anchor = createTestAnchor();

    await createEditParsedLinkUrlAndAliasInPopover(anchor)({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ alias: 'current', url: 'target' }),
      sourcePath: SOURCE_PATH
    });

    expect(mockEditFieldsInPopover).toHaveBeenCalledWith({
      anchor,
      fields: [
        {
          defaultValue: 'current',
          key: 'alias',
          name: 'Alias'
        },
        {
          defaultValue: 'target',
          key: 'url',
          name: 'URL',
          onCreate: expect.any(Function) as unknown
        }
      ]
    });
  });

  it('should attach a link path suggest to the url field of an internal link', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);
    const app = createMockApp();

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app,
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ isExternal: false, url: 'target' }),
      sourcePath: SOURCE_PATH
    });

    const urlField = mockEditFieldsInPopover.mock.calls[0]?.[0].fields.find((field) => field.key === 'url');
    const inputEl = document.createElement('input');
    urlField?.onCreate?.(strictProxy<TextComponent>({ inputEl }));

    expect(mockLinkPathInputSuggest).toHaveBeenCalledWith({ app, inputEl, sourcePath: SOURCE_PATH });
  });

  it('should attach no suggest to the url field of an external link', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ isExternal: true, isWikilink: false, url: 'https://example.com' }),
      sourcePath: SOURCE_PATH
    });

    const urlField = mockEditFieldsInPopover.mock.calls[0]?.[0].fields.find((field) => field.key === 'url');
    expect(urlField).toBeDefined();
    expect(urlField?.onCreate).toBeUndefined();
  });

  it('should offer the alias for editing first, so it is the field the popover focuses', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ alias: 'current', url: 'target' }),
      sourcePath: SOURCE_PATH
    });

    /*
     * The popover focuses and selects its FIRST input, so the field order is what decides which one is ready
     * to be typed over — the alias, per GH #7.
     */
    const [firstField] = mockEditFieldsInPopover.mock.calls[0]?.[0].fields ?? [];
    expect(firstField?.key).toBe('alias');
  });

  it('should default the alias field to empty when there is no alias', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app: createMockApp(),
      applyReplacement: vi.fn(),
      parsedLink: createParsedLink({ url: 'target' }),
      sourcePath: SOURCE_PATH
    });

    expect(mockEditFieldsInPopover).toHaveBeenCalledWith(
      expect.objectContaining({
        fields: [
          expect.objectContaining({ defaultValue: '', key: 'alias' }),
          expect.objectContaining({ defaultValue: 'target', key: 'url' })
        ]
      })
    );
  });

  it('should not apply a replacement when the popover is dismissed', async () => {
    mockEditFieldsInPopover.mockResolvedValue(null);
    const applyReplacement = vi.fn();

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app: createMockApp(),
      applyReplacement,
      parsedLink: createParsedLink(),
      sourcePath: SOURCE_PATH
    });

    expect(mockGenerateRawMarkdownLink).not.toHaveBeenCalled();
    expect(applyReplacement).not.toHaveBeenCalled();
  });

  it('should rebuild the link with the new url and alias preserving its flags and apply the replacement', async () => {
    mockEditFieldsInPopover.mockResolvedValue({ alias: 'new alias', url: 'new-target' });
    mockGenerateRawMarkdownLink.mockReturnValue('[[new-target|new alias]]');
    const applyReplacement = vi.fn();

    await createEditParsedLinkUrlAndAliasInPopover(createTestAnchor())({
      app: createMockApp(),
      applyReplacement,
      parsedLink: createParsedLink({
        hasAngleBrackets: true,
        isEmbed: true,
        isWikilink: true,
        title: 'the title',
        url: 'target'
      }),
      sourcePath: SOURCE_PATH
    });

    expect(mockGenerateRawMarkdownLink).toHaveBeenCalledWith({
      alias: 'new alias',
      isEmbed: true,
      isWikilink: true,
      shouldUseAngleBrackets: true,
      title: 'the title',
      url: 'new-target'
    });
    expect(applyReplacement).toHaveBeenCalledWith('[[new-target|new alias]]');
  });
});

function createTestAnchor(): PopoverAnchor {
  return {
    bottom: 100,
    doc: document,
    left: 40
  };
}
