import type { KotlinVariableDeclarationValue } from '../../kotlin-variable-declaration-value.ts';
import type { TypedKotlinVariableDeclarationValue } from '../__typed/typed-kotlin-variable-declaration-value.ts';

export type KotlinVariableDeclarationTransitionValue =
  TypedKotlinVariableDeclarationValue<'Transition'>;

export function isKotlinVariableDeclarationTransitionValue(
  input: KotlinVariableDeclarationValue,
): input is KotlinVariableDeclarationTransitionValue {
  return input.type === 'Transition';
}
