import { describe, expect, it } from 'vitest';
import type { CssVariableDeclaration } from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/css-variable-declaration.ts';
import { computeModifierChangedTokenNames } from './compute-modifier-changed-token-names.ts';

const BASE: CssVariableDeclaration[] = [
  { name: '--esds-color-gray-500', value: '#888888' },
  { name: '--esds-color-background-brand-infomaniak', value: 'var(--esds-color-blue-600)' },
  { name: '--esds-color-background-brand', value: 'var(--esds-color-background-brand-infomaniak)' },
  { name: '--esds-button-background-color', value: 'var(--esds-color-background-brand)' },
];

const MAIL: CssVariableDeclaration[] = [
  { name: '--esds-color-gray-500', value: '#777777' },
  { name: '--esds-color-background-brand-infomaniak', value: 'var(--esds-color-blue-600)' },
  { name: '--esds-color-background-brand', value: 'var(--esds-color-background-brand-mail)' },
  { name: '--esds-button-background-color', value: 'var(--esds-color-background-brand)' },
];

describe('computeModifierChangedTokenNames', () => {
  it('collects the names of the tokens whose value differs from the base in at least one context', () => {
    const changedTokenNames: ReadonlySet<string> = computeModifierChangedTokenNames({
      baseDeclarations: BASE,
      contextDeclarations: new Map([
        ['mail', MAIL],
        ['infomaniak', BASE],
      ]),
    });

    expect(changedTokenNames).toEqual(
      new Set(['--esds-color-gray-500', '--esds-color-background-brand']),
    );
  });

  it('returns an empty set when every context matches the base', () => {
    const changedTokenNames: ReadonlySet<string> = computeModifierChangedTokenNames({
      baseDeclarations: BASE,
      contextDeclarations: new Map([
        ['infomaniak', BASE],
        ['mail', [...BASE]],
      ]),
    });

    expect(changedTokenNames.size).toBe(0);
  });

  it('ignores context-only tokens absent from the base', () => {
    const changedTokenNames: ReadonlySet<string> = computeModifierChangedTokenNames({
      baseDeclarations: BASE,
      contextDeclarations: new Map([
        ['mail', [...MAIL, { name: '--esds-color-context-only', value: '#123456' }]],
        ['infomaniak', BASE],
      ]),
    });

    expect(changedTokenNames).not.toContain('--esds-color-context-only');
  });
});
