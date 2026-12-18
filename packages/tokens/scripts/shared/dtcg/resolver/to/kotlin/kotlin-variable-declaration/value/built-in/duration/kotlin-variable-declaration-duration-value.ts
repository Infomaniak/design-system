import type { KotlinVariableDeclarationValue } from '../../kotlin-variable-declaration-value.ts';
import type { TypedKotlinVariableDeclarationValue } from '../__typed/typed-kotlin-variable-declaration-value.ts';

export type KotlinVariableDeclarationDurationValue =
  TypedKotlinVariableDeclarationValue<'Duration'>;

export function isKotlinVariableDeclarationDurationValue(
  input: KotlinVariableDeclarationValue,
): input is KotlinVariableDeclarationDurationValue {
  return input.type === 'Duration';
}
