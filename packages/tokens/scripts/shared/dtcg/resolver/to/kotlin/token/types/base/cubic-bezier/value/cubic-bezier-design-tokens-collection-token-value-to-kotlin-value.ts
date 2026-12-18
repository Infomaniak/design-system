import type { CubicBezierDesignTokensCollectionTokenValue } from '../../../../../../../token/types/base/cubic-bezier/value/cubic-bezier-design-tokens-collection-token-value.ts';
import type { KotlinVariableDeclarationCubicBezierEasingValue } from '../../../../../kotlin-variable-declaration/value/built-in/cubic-bezier-easing/kotlin-variable-declaration-cubic-bezier-easing-value.ts';
import { numberToKotlinFloatValue } from '../../number/value/number-to-kotlin-float-value.ts';

export function cubicBezierDesignTokensCollectionTokenValueToKotlinValue(
  value: CubicBezierDesignTokensCollectionTokenValue,
): KotlinVariableDeclarationCubicBezierEasingValue {
  return {
    type: 'CubicBezierEasing',
    value: `CubicBezierEasing(${value.map(numberToKotlinFloatValue).join(', ')})`,
  };
}
