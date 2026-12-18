import { dedent } from '../../../../../../../../../../../scripts/helpers/misc/string/dedent/dedent.ts';

export function durationDesignTokensCollectionTokenToHtmlPreview(cssVariableName: string): string {
  const height: string = '8px';

  return dedent`
    <div
      style="
        position: relative;
        width: 120px;
        height: ${height};
        background: #f3f4f6;
        border: 1px solid #e5e7eb;
        border-radius: calc(${height} * 0.5);
        overflow: hidden;
      "
    >
      <div
        style="
          position: absolute;
          left: 0;
          top: 0;
          height: ${height};
          width: ${height};
          transform: translateX(calc(${height} * -0.5));
          border-radius: calc(${height} * 0.5);
          background: #60a5fa;
          animation-name: esds-duration-preview;
          animation-duration: var(${cssVariableName});
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        "
      ></div>
    </div>
  `;
}
