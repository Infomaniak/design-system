import { transitionToHtmlPreview } from '../transition/transition-to-html-preview.ts';

export function delayToHtmlPreview(value: string): string {
  return transitionToHtmlPreview(`1s linear ${value}`);
}
