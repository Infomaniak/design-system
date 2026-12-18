import { transitionToHtmlPreview } from '../transition/transition-to-html-preview.ts';

export function durationToHtmlPreview(value: string): string {
  return transitionToHtmlPreview(`${value} linear 0s`);
}
