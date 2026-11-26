import React from 'react';
import { staticFile } from 'remotion';

const WEIGHTS = [400, 500, 600, 700, 800, 900] as const;

export const FontLoader: React.FC = () => {
  const arabicFaces = WEIGHTS.map(
    (w) => `
    @font-face {
      font-family: 'Cairo';
      font-style: normal;
      font-weight: ${w};
      src: url('${staticFile(`fonts/cairo-arabic-${w}-normal.woff2`)}') format('woff2');
    }`
  ).join('\n');

  const latinFaces = WEIGHTS.map(
    (w) => `
    @font-face {
      font-family: 'Cairo';
      font-style: normal;
      font-weight: ${w};
      unicode-range: U+0000-00FF;
      src: url('${staticFile(`fonts/cairo-latin-${w}-normal.woff2`)}') format('woff2');
    }`
  ).join('\n');

  return <style dangerouslySetInnerHTML={{ __html: arabicFaces + '\n' + latinFaces }} />;
};
