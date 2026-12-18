import { transitionToHtmlPreview } from '../transition/transition-to-html-preview.ts';

export function timingFunctionToHtmlPreview(value: string): string {
  return transitionToHtmlPreview(`1s ${value} 0s`);
}
