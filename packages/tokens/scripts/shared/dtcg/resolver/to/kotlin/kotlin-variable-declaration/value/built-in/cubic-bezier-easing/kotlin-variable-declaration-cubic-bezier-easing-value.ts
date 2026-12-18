import type { KotlinVariableDeclarationValue } from '../../kotlin-variable-declaration-value.ts';
import type { TypedKotlinVariableDeclarationValue } from '../__typed/typed-kotlin-variable-declaration-value.ts';

export type KotlinVariableDeclarationCubicBezierEasingValue =
  TypedKotlinVariableDeclarationValue<'CubicBezierEasing'>;

export function isKotlinVariableDeclarationCubicBezierEasingValue(
  input: KotlinVariableDeclarationValue,
): input is KotlinVariableDeclarationCubicBezierEasingValue {
  return input.type === 'CubicBezierEasing';
}
