import type { CubicBezierDesignTokensCollectionToken } from '../../../../../../token/types/base/cubic-bezier/cubic-bezier-design-tokens-collection-token.ts';
import type { CubicBezierDesignTokensCollectionTokenValue } from '../../../../../../token/types/base/cubic-bezier/value/cubic-bezier-design-tokens-collection-token-value.ts';
import type { StringFigmaDesignToken } from '../../../../figma/token/types/string/string-figma-design-token.ts';
import { designTokensCollectionTokenWithMapValueToFigmaDesignToken } from '../../design-tokens-collection-token-with-map-value-to-figma-design-token.ts';

export function cubicBezierDesignTokensCollectionTokenToCubicBezierFigmaDesignToken(
  token: CubicBezierDesignTokensCollectionToken,
): StringFigmaDesignToken {
  return designTokensCollectionTokenWithMapValueToFigmaDesignToken(
    token,
    'string',
    cubicBezierDesignTokensCollectionTokenValueToFigmaValue,
  );
}

export function cubicBezierDesignTokensCollectionTokenValueToFigmaValue(
  value: CubicBezierDesignTokensCollectionTokenValue,
): string {
  return JSON.stringify(value);
}
