import type { DurationDesignTokenValueUnit } from '../../../../../../../../design-token/token/types/base/types/duration/value/members/unit/duration-design-token-value-unit.ts';
import type { DurationDesignTokensCollectionTokenValue } from '../../../../../../../token/types/base/duration/value/duration-design-tokens-collection-token-value.ts';
import type { KotlinVariableDeclarationDurationValue } from '../../../../../kotlin-variable-declaration/value/built-in/duration/kotlin-variable-declaration-duration-value.ts';

export function durationDesignTokensCollectionTokenValueToKotlinValue(
  value: DurationDesignTokensCollectionTokenValue,
): KotlinVariableDeclarationDurationValue {
  return {
    type: 'Duration',
    value: `${durationValueToKotlinDurationValue(value.value)}.${durationUnitToKotlinDurationUnit(value.unit)}`,
  };
}

/* INTERNAL */

function durationValueToKotlinDurationValue(value: number): string {
  return value < 0 ? `(${value.toString(10)})` : value.toString(10);
}

function durationUnitToKotlinDurationUnit(unit: DurationDesignTokenValueUnit): string {
  switch (unit) {
    case 'ms':
      return 'milliseconds';
    case 's':
      return 'seconds';
    default:
      throw new Error(`Unsupported unit: ${unit}`);
  }
}
