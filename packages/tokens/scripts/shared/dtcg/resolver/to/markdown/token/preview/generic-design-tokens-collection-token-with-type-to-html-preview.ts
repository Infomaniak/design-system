import { CSS_VARIABLE_PREFIX } from '../../../../../../../scripts/build-tokens/src/constants/css-variable-prefix.ts';
import type { GenericDesignTokensCollectionTokenWithType } from '../../../../token/design-tokens-collection-token.ts';
import { isCubicBezierDesignTokensCollectionToken } from '../../../../token/types/base/cubic-bezier/is-cubic-bezier-design-tokens-collection-token.ts';
import { isDurationDesignTokensCollectionToken } from '../../../../token/types/base/duration/is-duration-design-tokens-collection-token.ts';
import { isTransitionDesignTokensCollectionToken } from '../../../../token/types/composite/transition/is-transition-design-tokens-collection-token.ts';
import { createCssVariableNameGenerator } from '../../../css/token/name/create-css-variable-name-generator.ts';
import { delayToHtmlPreview } from './delay/delay-to-html-preview.ts';
import { durationToHtmlPreview } from './duration/duration-to-html-preview.ts';
import { timingFunctionToHtmlPreview } from './timing-function/timing-function-to-html-preview.ts';
import { transitionToHtmlPreview } from './transition/transition-to-html-preview.ts';

export function genericDesignTokensCollectionTokenWithTypeToHtmlPreview(
  token: GenericDesignTokensCollectionTokenWithType,
): string {
  const tokenName: string = token.name.join('.');
  const cssVariableName: string = createCssVariableNameGenerator({
    prefix: CSS_VARIABLE_PREFIX,
  })(token.name);

  const cssVariable: string = `var(${cssVariableName})`;

  if (isDurationDesignTokensCollectionToken(token)) {
    if (tokenName.includes('delay')) {
      return delayToHtmlPreview(cssVariable);
    }
    return durationToHtmlPreview(cssVariable);
  }

  if (isCubicBezierDesignTokensCollectionToken(token)) {
    return timingFunctionToHtmlPreview(cssVariable);
  }

  if (isTransitionDesignTokensCollectionToken(token)) {
    return transitionToHtmlPreview(cssVariable);
  }

  throw new Error(`Unable to convert token ${JSON.stringify(tokenName)} to html preview.`);
}
