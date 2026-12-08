import { areCssVariableDeclarationValuesEqual } from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/are-css-variable-declaration-values-equal.ts';
import type { CssVariableDeclaration } from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/css-variable-declaration.ts';
import {
  partitionCssVariableDeclarations,
  type PartitionedCssVariableDeclarations,
} from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/references-css-variable.ts';
import { cssVariableDeclarationsToTwoBlockString } from '../css-variable-declarations-to-two-block-string/css-variable-declarations-to-two-block-string.ts';

export interface ModifierContextCssFiles {
  readonly root: string;
  readonly attr: string;
}

export interface BuildModifierContextCssFilesOptions {
  readonly modifier: string;
  readonly context: string;
  readonly declarations: readonly CssVariableDeclaration[];
  readonly baseDeclarations: readonly CssVariableDeclaration[];
  readonly changedTokenNames: ReadonlySet<string>;
}

export function buildModifierContextCssFiles({
  modifier,
  context,
  declarations,
  baseDeclarations,
  changedTokenNames,
}: BuildModifierContextCssFilesOptions): ModifierContextCssFiles {
  const { leaves, aliases }: PartitionedCssVariableDeclarations = partitionCssVariableDeclarations(
    filterDeadOverrides(declarations, baseDeclarations, changedTokenNames),
  );

  const scopeSelector: string = `[data-esds-${modifier}="${context}"]`;

  return {
    root: cssVariableDeclarationsToTwoBlockString(leaves, aliases, {
      leavesSelector: ':root,\n:host',
      aliasesSelector: ':host,\n:where(*)',
    }),
    attr: cssVariableDeclarationsToTwoBlockString(leaves, aliases, {
      leavesSelector: scopeSelector,
      aliasesSelector: `${scopeSelector},\n${scopeSelector} :where(*)`,
    }),
  };
}

/* INTERNAL */

function filterDeadOverrides(
  declarations: readonly CssVariableDeclaration[],
  baseDeclarations: readonly CssVariableDeclaration[],
  changedTokenNames: ReadonlySet<string>,
): CssVariableDeclaration[] {
  const baseByName: Map<string, CssVariableDeclaration> = new Map(
    baseDeclarations.map(
      (declaration: CssVariableDeclaration): [string, CssVariableDeclaration] => [
        declaration.name,
        declaration,
      ],
    ),
  );

  return declarations.filter((declaration: CssVariableDeclaration): boolean => {
    const base: CssVariableDeclaration | undefined = baseByName.get(declaration.name);

    if (base === undefined || !areCssVariableDeclarationValuesEqual(base, declaration)) {
      return true;
    }

    // Explicit reset: another context of the same modifier overrides this
    // token, so a scope of this context nested inside that context's scope
    // must be able to stop the inherited override, even though the value
    // emitted here is identical to the base.
    return changedTokenNames.has(declaration.name);
  });
}
