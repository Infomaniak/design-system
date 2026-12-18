import { describe, expect, it } from 'vitest';
import { DesignTokensCollection } from '../../../../../../shared/dtcg/resolver/design-tokens-collection.ts';
import type { MarkdownTokenRow } from '../../../../../../shared/dtcg/resolver/to/markdown/token/markdown-token-row.ts';
import type {
  GenericDesignTokensCollectionToken,
  GenericDesignTokensCollectionTokenWithType,
} from '../../../../../../shared/dtcg/resolver/token/design-tokens-collection-token.ts';
import {
  T1_DIRECTORY_NAME,
  T2_DIRECTORY_NAME,
  T3_DIRECTORY_NAME,
} from '../../../constants/design-token-tiers.ts';
import {
  generateRowContent,
  groupTokensByTierAndCategory,
  renderTokenToRow,
} from './build-markdown-tokens.ts';

function createMockColorToken(fileTier: string): GenericDesignTokensCollectionToken {
  return {
    files: [`/tokens/${fileTier}/color.tokens.json`],
    name: ['color', 'background', 'base'],
    type: 'color',
    value: { hex: '#f4364f', components: [0.956, 0.211, 0.309], colorSpace: 'srgb' },
    description: 'Base background color',
  };
}

function createMockUnmappedColorToken(fileTier: string): GenericDesignTokensCollectionToken {
  return {
    files: [`/tokens/${fileTier}/color.tokens.json`],
    name: ['color'],
    type: 'color',
    value: { hex: '#ffffff', components: [1, 1, 1], colorSpace: 'srgb' },
    description: 'Unmapped color',
  };
}

function createMockCubicBezierToken(fileTier: string): GenericDesignTokensCollectionToken {
  return {
    files: [`/tokens/${fileTier}/cubic-bezier.tokens.json`],
    name: ['timing-function', 'ease'],
    type: 'cubic-bezier',
    value: [0.25, 0.1, 0.25, 1],
    description: 'Ease timing function',
  };
}

function createMockNumberToken(
  fileTier: string,
  name: string[] = ['opacity', 'medium'],
  value: number = 0.5,
): GenericDesignTokensCollectionToken {
  return {
    files: [`/tokens/${fileTier}/number.tokens.json`],
    name,
    type: 'number',
    value,
    description: 'Number token',
  };
}

function createContextWithTokens(tierPrefix: string, tokens: GenericDesignTokensCollectionToken[]) {
  return {
    collection: new DesignTokensCollection(tokens),
    tierPrefix,
  };
}

describe('renderTokenToRow', () => {
  describe('tailwind class attachment by tier', () => {
    it('should attach tailwindClasses for T2 tokens', () => {
      const token = createMockColorToken(T2_DIRECTORY_NAME);
      const context = createContextWithTokens('t2', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toStrictEqual(['bg-base']);
    });

    it('should attach tailwindClasses for T3 tokens', () => {
      const token = createMockColorToken(T3_DIRECTORY_NAME);
      const context = createContextWithTokens('t3', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toStrictEqual(['bg-base']);
    });

    it('should omit tailwindClasses for T1 tokens', () => {
      const token = createMockColorToken(T1_DIRECTORY_NAME);
      const context = createContextWithTokens('t1', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toBeUndefined();
    });
  });

  describe('unmapped tokens on T2/T3', () => {
    it('should return row with tailwindClasses set to null when getTailwindClass returns null', () => {
      const token = createMockUnmappedColorToken(T2_DIRECTORY_NAME);
      const context = createContextWithTokens('t2', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toBeNull();
      expect(row!.name).toBe('color');
    });

    it('should return row with tailwindClasses set to null for T3 unmapped tokens', () => {
      const token = createMockUnmappedColorToken(T3_DIRECTORY_NAME);
      const context = createContextWithTokens('t3', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toBeNull();
    });
  });

  describe('unsupported token types', () => {
    it('should return undefined for token types with no markdown renderer', () => {
      const token = createMockCubicBezierToken(T2_DIRECTORY_NAME);
      const context = createContextWithTokens('t2', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeUndefined();
    });
  });

  describe('number token edge case', () => {
    it('should render number tokens and attach tailwindClasses on T2', () => {
      const token = createMockNumberToken(T2_DIRECTORY_NAME);
      const context = createContextWithTokens('t2', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.tailwindClasses).toStrictEqual(['opacity-medium']);
      expect(row!.name).toBe('opacity.medium');
    });

    it('should render number tokens containing opacity anywhere in their name with the opacity preview', () => {
      const token = createMockNumberToken(T3_DIRECTORY_NAME, ['avatar', 'opacity', 'disabled']);
      const context = createContextWithTokens('t3', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.preview).toContain('opacity: var(--esds-avatar-opacity-disabled)');
    });

    it('should render font line-height number tokens with the line-height preview', () => {
      const token = createMockNumberToken(T1_DIRECTORY_NAME, ['font', 'line-height', '16'], 1.4);
      const context = createContextWithTokens('t1', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.preview).toContain('line-height: var(--esds-font-line-height-16)');
    });

    it('should keep non-font line-height number tokens on the generic number preview', () => {
      const token = createMockNumberToken(T2_DIRECTORY_NAME, ['text', 'md', 'line-height'], 1.4);
      const context = createContextWithTokens('t2', [token]);
      const row = renderTokenToRow(token, context);
      expect(row).toBeDefined();
      expect(row!.preview).toContain('font-family: monospace');
      expect(row!.preview).not.toContain('line-height: var(');
    });
  });
});

describe('generateRowContent', () => {
  it('should render Tailwind buttons when tailwindClasses is an array', () => {
    const row: MarkdownTokenRow = {
      preview: '<div>Preview</div>',
      name: 'color.background.base',
      cssVariable: '--esds-color-background-base',
      tailwindClasses: ['bg-background-base', 'text-content-primary'],
      description: 'A sample color token',
    };
    const html = generateRowContent(row);
    expect(html).toContain('Tailwind:');
    expect(html).toContain('bg-background-base');
    expect(html).toContain('text-content-primary');
    expect(html).toContain('data-clipboard="bg-background-base"');
    expect(html).toContain('data-clipboard="text-content-primary"');
    expect(html).toContain('class="token-value"');
    expect(html).toContain('<button');
  });

  it('should omit Tailwind row when tailwindClasses is null', () => {
    const row: MarkdownTokenRow = {
      preview: '<div>Preview</div>',
      name: 'color',
      cssVariable: '--esds-color',
      tailwindClasses: null,
      description: 'Unmapped token',
    };
    const html = generateRowContent(row);
    expect(html).not.toContain('Tailwind:');
    expect(html).not.toContain('data-clipboard="bg-');
    expect(html).toContain('var(--esds-color)');
  });

  it('should omit Tailwind row when tailwindClasses is undefined', () => {
    const row: MarkdownTokenRow = {
      preview: '<div>Preview</div>',
      name: 'color.background.base',
      cssVariable: '--esds-color-background-base',
      description: 'T1 token',
    };
    const html = generateRowContent(row);
    expect(html).not.toContain('Tailwind:');
    expect(html).toContain('var(--esds-color-background-base)');
  });

  it('should include all parts for a normal token row', () => {
    const row: MarkdownTokenRow = {
      preview: '<div>Color swatch</div>',
      name: 'color.red.500',
      cssVariable: '--esds-color-red-500',
      tailwindClasses: ['bg-red-500'],
      description: 'Primary red 500',
    };
    const html = generateRowContent(row);
    expect(html).toContain('Color swatch');
    expect(html).toContain('color.red.500');
    expect(html).toContain('var(--esds-color-red-500)');
    expect(html).toContain('bg-red-500');
    expect(html).toContain('Primary red 500');
    expect(html).toContain('<tr>');
    expect(html).toContain('</tr>');
  });
});

describe('groupTokensByTierAndCategory — reference-only tokens', () => {
  it('should group reference-only tokens (no $type) by resolving the referenced token type', () => {
    const baseToken: GenericDesignTokensCollectionToken = {
      files: ['/tokens/t1-primitive/color.tokens.json'],
      name: ['color', 'brand', 'default'],
      type: 'color',
      value: { hex: '#f4364f', components: [0.956, 0.211, 0.309], colorSpace: 'srgb' },
      description: 'Base brand color',
    };

    const referenceToken: GenericDesignTokensCollectionToken = {
      files: ['/tokens/t3-component/text-link.tokens.json'],
      name: ['text-link', 'color', 'default'],
      value: '{color.brand.default}',
      description: 'Text link default color',
    } as GenericDesignTokensCollectionToken;

    const collection = new DesignTokensCollection([baseToken, referenceToken]);

    const typedTokens = collection
      .tokens()
      .map(
        (
          token: GenericDesignTokensCollectionToken,
        ): GenericDesignTokensCollectionTokenWithType => ({
          ...token,
          type: collection.resolve(token).type,
        }),
      );
    const groups = groupTokensByTierAndCategory(typedTokens);

    const group = groups.get('t3-text-link');
    expect(group).toBeDefined();
    expect(group!.tokens).toHaveLength(1);
    expect(group!.tokens[0].name).toEqual(['text-link', 'color', 'default']);
  });
});
