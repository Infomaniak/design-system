import { dedent } from '../../../../../../../../../../../../../scripts/helpers/misc/string/dedent/dedent.ts';
import type { TransitionDesignTokensCollectionTokenValue } from '../../../../../../../token/types/composite/transition/value/transition-design-tokens-collection-token-value.ts';
import type { KotlinVariableDeclarationTransitionValue } from '../../../../../kotlin-variable-declaration/value/built-in/transition/kotlin-variable-declaration-transition-value.ts';
import type { KotlinVariableDeclarationValue } from '../../../../../kotlin-variable-declaration/value/kotlin-variable-declaration-value.ts';
import {
  valueOrCurlyReferenceToKotlinVariableReference,
  type ValueOrCurlyReferenceToKotlinVariableReferenceOptions,
} from '../../../../../reference/value-or-curly-reference-to-kotlin-variable-reference.ts';
import { cubicBezierDesignTokensCollectionTokenValueToKotlinValue } from '../../../base/cubic-bezier/value/cubic-bezier-design-tokens-collection-token-value-to-kotlin-value.ts';
import { durationDesignTokensCollectionTokenValueToKotlinValue } from '../../../base/duration/value/duration-design-tokens-collection-token-value-to-kotlin-value.ts';

export type TransitionDesignTokensCollectionTokenValueToKotlinValueOptions =
  ValueOrCurlyReferenceToKotlinVariableReferenceOptions;

export function transitionDesignTokensCollectionTokenValueToKotlinValue(
  value: TransitionDesignTokensCollectionTokenValue,
  options?: TransitionDesignTokensCollectionTokenValueToKotlinValueOptions,
): KotlinVariableDeclarationTransitionValue {
  const duration: KotlinVariableDeclarationValue = valueOrCurlyReferenceToKotlinVariableReference(
    value.duration,
    durationDesignTokensCollectionTokenValueToKotlinValue,
    options,
  );

  const delay: KotlinVariableDeclarationValue = valueOrCurlyReferenceToKotlinVariableReference(
    value.delay,
    durationDesignTokensCollectionTokenValueToKotlinValue,
    options,
  );

  const timingFunction: KotlinVariableDeclarationValue =
    valueOrCurlyReferenceToKotlinVariableReference(
      value.timingFunction,
      cubicBezierDesignTokensCollectionTokenValueToKotlinValue,
      options,
    );

  return {
    type: 'Transition',
    value: dedent`
      Transition(
        duration = ${duration.value},
        delay = ${delay.value},
        timingFunction = ${timingFunction.value},
      )
    `,
  };
}
