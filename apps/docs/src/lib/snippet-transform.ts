/**
 * Sanitizes the Storybook 11 code-panel snippets of Lit web components.
 *
 * The docgen server emits custom-render stories as the raw Lit template of
 * the render function, with arg values inlined but the `html` tag, template
 * expressions and `ifDefined()` calls left in place. That is not valid HTML,
 * so the Code panel renders it unhighlighted, and docs consumers see
 * implementation details such as private custom-attribute directives or
 * inline event handlers.
 *
 * The transform unwraps the template and resolves the statically known
 * patterns; anything it does not recognize (loop expressions, identifiers of
 * cross-module constants) passes through untouched. It runs as
 * `parameters.docs.source.transform` (see `.storybook/preview.tsx`).
 */
export function sanitizeLitSnippet(source: string): string {
  if (!/^html`/.test(source.trimStart())) {
    return source;
  }

  let result = source
    .trim()
    .replace(/^html`/, '')
    .replace(/`$/, '');

  // Private custom-attribute directives are meaningless to docs consumers.
  result = result.replace(/^[ \t]*\$\{define[A-Za-z]+\}[ \t]*\n/gm, '');

  // Inline event handlers are story implementation noise, not usage guidance.
  result = result.replace(/^[ \t]*@[\w.-]+="[^"]*"[ \t]*\n/gm, '');

  // Bindings to undefined produce no attribute on the rendered element.
  result = result.replace(/^[ \t]*[\w-]+="\$\{ifDefined\(undefined\)\}"[ \t]*\n/gm, '');
  result = result.replace(/^[ \t]*[\w-]+=\$\{ifDefined\(undefined\)\}[ \t]*\n/gm, '');
  result = result.replace(/^[ \t]*\?[\w-]+=\$\{undefined\}[ \t]*\n/gm, '');
  result = result.replace(/^[ \t]*\.[\w-]+=\$\{undefined\}[ \t]*\n/gm, '');

  // Boolean attribute bindings collapse to their rendered form.
  result = result.replace(/^[ \t]*\?[\w-]+=\$\{false\}[ \t]*\n/gm, '');
  result = result.replace(/^[ \t]*\?[\w-]+="\$\{false\}"[ \t]*\n/gm, '');
  result = result.replace(/\?([\w-]+)=\$\{true\}/g, '$1');
  result = result.replace(/\?([\w-]+)="\$\{true\}"/g, '$1');

  // `ifDefined` over a string literal resolves to the literal.
  result = result.replace(/=\$\{ifDefined\('([^']*)'\)\}/g, '="$1"');
  result = result.replace(/="\$\{ifDefined\('([^']*)'\)\}"/g, '="$1"');
  // `ifDefined` over an identifier keeps the identifier as a placeholder.
  result = result.replace(/=\$\{ifDefined\(([\w$.[\]'"-]+)\)\}/g, '="${$1}"');
  result = result.replace(/="\$\{ifDefined\(([\w$.[\]'"-]+)\)\}"/g, '="${$1}"');

  // Property bindings of reflected attributes become plain attributes.
  result = result.replace(/\.([\w-]+)=\$\{'([^']*)'\}/g, '$1="$2"');

  // Unquoted string bindings are normalized to quoted attribute values.
  result = result.replace(/=\$\{'([^']*)'\}/g, '="$1"');

  // Trivial arg-driven ternaries resolve to the rendered branch.
  result = result.replace(
    /\$\{\s*(undefined|'([^']*)')\s*===\s*'([^']*)'\s*\?\s*'([^']*)'\s*:\s*'([^']*)'\s*\}/g,
    (
      _match: string,
      _left: string,
      leftValue: string,
      rightValue: string,
      whenTrue: string,
      whenFalse: string,
    ) => (leftValue === rightValue ? whenTrue : whenFalse),
  );

  // String-literal expressions inline as plain content.
  result = result.replace(/\$\{'([^']*)'\}/g, '$1');

  // Drop blank lines left behind by removed attributes.
  result = result.replace(/\n{3,}/g, '\n\n');

  return result.trim();
}
