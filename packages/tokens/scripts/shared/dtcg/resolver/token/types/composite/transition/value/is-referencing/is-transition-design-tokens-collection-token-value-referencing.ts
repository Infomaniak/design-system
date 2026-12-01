import type { CurlyReference } from '../../../../../../../design-token/reference/types/curly/curly-reference.ts';
import type { TransitionDesignTokensCollectionTokenValue } from '../transition-design-tokens-collection-token-value.ts';

export function isTransitionDesignTokensCollectionTokenValueReferencing(
  value: TransitionDesignTokensCollectionTokenValue,
  target: CurlyReference,
): boolean {
  return value.duration === target || value.delay === target || value.timingFunction === target;
}
