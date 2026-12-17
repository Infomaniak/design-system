import React from 'react';

export interface FontPreviewProps {
  readonly fontFamily: string;
  readonly fontWeight: string;
}

const FontPreview: React.FC<FontPreviewProps> = ({ fontFamily, fontWeight }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: '1rem',
    }}
  >
    <div
      style={{
        fontSize: '3.5rem',
        lineHeight: '1.5',
        color: 'var(--esds-color-content-secondary)',
        fontFamily,
        fontWeight,
      }}
    >
      Aa
    </div>
    <div
      style={{
        fontSize: '1rem',
        lineHeight: '1.5',
        color: 'var(--esds-color-content-primary)',
        fontFamily,
        fontWeight,
      }}
    >
      ABCDEFGHIJKLMNOPQRSTUVWXYZ
      <br />
      abcdefghijklmnopqrstuvwxyz
      <br />
      1234567890(,.;:?!$&*)
    </div>
  </div>
);

export default FontPreview;
