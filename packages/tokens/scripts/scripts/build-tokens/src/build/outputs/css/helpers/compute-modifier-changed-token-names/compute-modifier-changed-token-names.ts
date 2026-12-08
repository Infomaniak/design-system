import { areCssVariableDeclarationValuesEqual } from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/are-css-variable-declaration-values-equal.ts';
import type { CssVariableDeclaration } from '../../../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/css-variable-declaration.ts';

export interface ComputeModifierChangedTokenNamesOptions {
  readonly baseDeclarations: readonly CssVariableDeclaration[];
  readonly contextDeclarations: ReadonlyMap<string, readonly CssVariableDeclaration[]>;
}

/**
 * Computes the CSS variable names whose resolved value differs from the base
 * in at least one context of a single modifier.
 *
 * Modifier context files must keep declaring these tokens even when their own
 * value is identical to the base: the declaration then acts as an explicit
 * reset, so a scope of this context nested inside another context's scope of
 * the same modifier stops the outer override from leaking in.
 */
export function computeModifierChangedTokenNames({
  baseDeclarations,
  contextDeclarations,
}: ComputeModifierChangedTokenNamesOptions): ReadonlySet<string> {
  const baseByName: Map<string, CssVariableDeclaration> = new Map(
    baseDeclarations.map(
      (declaration: CssVariableDeclaration): [string, CssVariableDeclaration] => [
        declaration.name,
        declaration,
      ],
    ),
  );

  const changedTokenNames: Set<string> = new Set();

  for (const declarations of contextDeclarations.values()) {
    for (const declaration of declarations) {
      const base: CssVariableDeclaration | undefined = baseByName.get(declaration.name);

      if (base !== undefined && !areCssVariableDeclarationValuesEqual(base, declaration)) {
        changedTokenNames.add(declaration.name);
      }
    }
  }

  return changedTokenNames;
}
