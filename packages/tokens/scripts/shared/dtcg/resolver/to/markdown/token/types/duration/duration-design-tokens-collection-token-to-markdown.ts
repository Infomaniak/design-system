import { CSS_VARIABLE_PREFIX } from '../../../../../../../../scripts/build-tokens/src/constants/css-variable-prefix.ts';
import type { DurationDesignTokensCollectionToken } from '../../../../../token/types/base/duration/duration-design-tokens-collection-token.ts';
import { createCssVariableNameGenerator } from '../../../../css/token/name/create-css-variable-name-generator.ts';
import type { MarkdownRenderContext } from '../../markdown-render-context.ts';
import type { MarkdownTokenRow } from '../../markdown-token-row.ts';

/**
 * Configuration options for duration markdown rendering
 */
export interface DurationMarkdownRenderOptions {
  /**
   * Width of the duration preview track in CSS units
   * @default "120px"
   */
  readonly previewWidth?: string;

  /**
   * Height of the duration preview track in CSS units
   * @default "8px"
   */
  readonly previewHeight?: string;

  /**
   * Color of the animated bar (CSS color value)
   * @default "#60a5fa" (blue-400)
   */
  readonly barColor?: string;
}

/**
 * Renders a duration design token to a markdown table row.
 *
 * Creates a visual preview with a bar filling a track in a loop, animated over
 * exactly the token's duration (`animation-duration: var(--esds-...)`). This
 * makes it easy to feel how fast or slow each duration is.
 * Useful for transition durations and delays.
 *
 * @param token - The duration design token to render
 * @param _context - The render context (unused for simple duration tokens)
 * @param options - Rendering options for customizing the preview
 * @returns A markdown table row with duration preview
 *
 * @example
 * Input: duration.150 with value { value: 150, unit: 'ms' }
 * Output: {
 *   preview: Track with a bar filling it over 150ms in a loop,
 *   name: 'duration.150',
 *   cssVariable: '--esds-duration-150',
 *   description: ''
 * }
 */
export function durationDesignTokensCollectionTokenToMarkdown(
  token: DurationDesignTokensCollectionToken,
  _context: MarkdownRenderContext,
  options: DurationMarkdownRenderOptions = {},
): MarkdownTokenRow {
  // Generate the CSS variable name for this token
  const cssVariable = createCssVariableNameGenerator({
    prefix: CSS_VARIABLE_PREFIX,
  })(token.name);

  const { previewWidth = '120px', previewHeight = '8px', barColor = '#60a5fa' } = options;

  // Create the duration preview HTML using CSS variable directly
  // The browser resolves var(--esds-*) via the CSS cascade
  // The esds-duration-preview keyframes live in apps/docs/src/styles/data-preview-value.css
  const preview = /* HTML */ `
    <div
      style="
      width: ${previewWidth};
      height: ${previewHeight};
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 999px;
      overflow: hidden;
      position: relative;
    "
    >
      <div
        class="esds-duration-preview-bar"
        style="
        height: 100%;
        width: 40%;
        background: ${barColor};
        border-radius: inherit;
        animation-name: esds-duration-preview;
        animation-duration: var(${cssVariable});
        animation-timing-function: linear;
        animation-iteration-count: infinite;
      "
      ></div>
    </div>
    <div data-preview-value="${cssVariable}"></div>
  `;

  return {
    preview,
    name: token.name.join('.'),
    cssVariable,
    description: token.description ?? '',
  };
}
