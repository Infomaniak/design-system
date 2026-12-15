import { glob } from 'node:fs/promises';
import { basename } from 'node:path';
import { readTextFile } from '../../../../../../../../../scripts/helpers/file/read-text-file.ts';
import { writeTextFileSafe } from '../../../../../../../../../scripts/helpers/file/write-text-file-safe.ts';
import type { Logger } from '../../../../../../../../../scripts/helpers/log/logger.ts';
import { block } from '../../../../../../../../../scripts/helpers/misc/block.ts';
import { toSnakeCase } from '../../../../../../../../../scripts/helpers/misc/case/to-snake-case/to-snake-case.ts';
import { dedent } from '../../../../../../../../../scripts/helpers/misc/string/dedent/dedent.ts';
import { indent } from '../../../../../../../../../scripts/helpers/misc/string/indent/indent.ts';
import { removeTrailingSlash } from '../../../../../../../../../scripts/helpers/path/remove-traling-slash.ts';
import type { SegmentsReference } from '../../../../../../shared/dtcg/design-token/reference/types/segments/segments-reference.ts';
import { DesignTokensCollection } from '../../../../../../shared/dtcg/resolver/design-tokens-collection.ts';
import type { CssVariableDeclaration } from '../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/css-variable-declaration.ts';
import { cssVariableDeclarationsToString } from '../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/to/css-variable-declarations-to-string.ts';
import { wrapCssVariableDeclarationsWithCssSelector } from '../../../../../../shared/dtcg/resolver/to/css/css-variable-declaration/to/wrap-css-variable-declarations-with-css-selector.ts';
import { segmentsReferenceToCssVariableReference } from '../../../../../../shared/dtcg/resolver/to/css/reference/segments-reference-to-css-variable-reference.ts';
import type { DesignTokensCollectionTokenToCssVariableDeclarationOptions } from '../../../../../../shared/dtcg/resolver/to/css/token/design-tokens-collection-token-to-css-variable-declaration.ts';
import { createCssVariableNameGenerator } from '../../../../../../shared/dtcg/resolver/to/css/token/name/create-css-variable-name-generator.ts';
import {
  DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION,
  RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION,
} from '../../../../../../shared/dtcg/resolver/to/css/token/name/default-generate-css-variable-name-function.ts';
import type { GenericDesignTokensCollectionToken } from '../../../../../../shared/dtcg/resolver/token/design-tokens-collection-token.ts';
import { T1_DIRECTORY_NAME } from '../../../constants/design-token-tiers.ts';
import { AUTO_GENERATED_FILE_HEADER } from '../../constants/auto-generated-file-header.ts';

// TAILWIND 4+
// https://tailwindcss.com/docs/theme#theme-variable-namespaces
// https://tailwindcss.com/docs/theme#default-theme-variable-reference

const CSS_AUTO_GENERATED_FILE_HEADER = `/*
  ${indent(AUTO_GENERATED_FILE_HEADER)}
*/`;

// NOTE: some numeric utilities are hardcoded in Tailwind's engine: bare values are
// accepted without any theme guard and editors always suggest them, so neither
// namespace resets (`--opacity-*: initial`) nor same-name `@utility` overrides
// (built-ins take precedence) can remove them.
// `@source not inline()` blocks the plain utilities' generation, while named tokens
// (`opacity-subtle`, `border-xs`, ...) and arbitrary values (`opacity-[0.33]`) keep
// working. Variant-prefixed forms (`hover:opacity-50`) still compile: the engine only
// matches the expanded candidate strings.
const NUMERIC_VALUE_GUARDS: readonly string[] = [
  // bare numeric opacity suggested by the engine (`opacity-0`..`opacity-100`, step 5)
  '@source not inline("opacity-{0..100..5}");',
  // bare numeric border widths suggested by the engine, every side
  // (`border-0`, `border-t-2`, `border-r-4`, ...)
  '@source not inline("border-{,x-,y-,t-,r-,b-,l-,s-,e-}{0,2,4,8}");',
  // bare numeric outline widths suggested by the engine
  // (`outline-0`, `outline-1`, `outline-2`, `outline-4`, `outline-8`)
  '@source not inline("outline-{0,1,2,4,8}");',
];

export interface BuildTailwindTokensOptions {
  readonly baseCollection: DesignTokensCollection;
  readonly componentsSourceDirectory: string;
  readonly outputDirectory: string;
  readonly logger: Logger;
}

export function buildTailwindTokens({
  baseCollection,
  componentsSourceDirectory,
  outputDirectory,
  logger,
}: BuildTailwindTokensOptions): Promise<void> {
  return logger.asyncTask('tailwind', async (logger: Logger): Promise<void> => {
    outputDirectory = removeTrailingSlash(outputDirectory);
    componentsSourceDirectory = removeTrailingSlash(componentsSourceDirectory);

    const spacingTokenKeys: string[] = [];

    const theme: string = block((): string => {
      const cssOptions: DesignTokensCollectionTokenToCssVariableDeclarationOptions = {
        generateCssVariableName: createCssVariableNameGenerator({
          prefix: 'esds',
        }),
      };

      const generateTailwindToken = (
        token: GenericDesignTokensCollectionToken,
        tailwindTokenName: string,
      ): CssVariableDeclaration => {
        return {
          name: tailwindTokenName,
          value: segmentsReferenceToCssVariableReference(token.name, cssOptions),
          description: token.description,
          deprecated: token.deprecated,
        };
      };

      // list the state tokens
      const stateTokens: readonly GenericDesignTokensCollectionToken[] = Array.from(
        baseCollection.tokens().filter((token: GenericDesignTokensCollectionToken): boolean => {
          return token.name.join('.').startsWith('color.state');
        }),
      );

      const themeVariableDeclarations: readonly CssVariableDeclaration[] = [
        // NOTE: when all namespaces will be bound, we'll swap to `--*: initial`
        ...[
          'color',
          'font',
          'text',
          'font-weight',
          'tracking',
          // 'leading',
          // 'breakpoint',
          'container',
          // 'spacing',
          'radius',
          'border-width',
          'outline-width',
          'shadow',
          // 'inset-shadow',
          // 'drop-shadow',
          'blur',
          // 'perspective',
          // 'aspect',
          // 'ease',
          // 'animate',
          'opacity',
        ].map((tailwindNamespace: string): CssVariableDeclaration => {
          return {
            name: `--${tailwindNamespace}-*`,
            value: 'initial',
          };
        }),
        // NOTE: reset all to initial (example)
        // {
        //   name: `--*`,
        //   value: 'initial',
        // },
        // reset all spacings
        {
          name: '--spacing',
          value: 'initial',
        },
        ...baseCollection
          .tokens()
          .flatMap(
            (token: GenericDesignTokensCollectionToken): readonly CssVariableDeclaration[] => {
              if (isTailwindToken(token)) {
                const tokenName: string = token.name.join('.');

                if (tokenName.startsWith('color')) {
                  // --color-* / --{utility}-color-* / --outline-color-*
                  return [
                    ...block((): readonly SegmentsReference[] => {
                      // NOTE: https://github.com/tailwindlabs/tailwindcss/blob/90f8ff41c8e2a4d17bc76921e23e9d672123da76/packages/tailwindcss/src/utilities.ts#L2952
                      //  not in the documentation, but we may associate color tokens to specific tailwind utilities.
                      if (tokenName.startsWith('color.background')) {
                        return [['background-color', ...token.name.slice(2)]];
                      } else if (tokenName.startsWith('color.border')) {
                        return [
                          ['border-color', ...token.name.slice(2)],
                          ['outline-color', ...token.name.slice(2)],
                        ];
                      } else if (tokenName.startsWith('color.content')) {
                        return [['text-color', ...token.name.slice(2)]];
                      } else {
                        return [['color', ...token.name.slice(1)]];
                      }
                    })
                      .map(DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION)
                      .map((tailwindToken: string): CssVariableDeclaration => {
                        return generateTailwindToken(token, tailwindToken);
                      }),
                    ...block((): readonly CssVariableDeclaration[] => {
                      // generate the state tokens applied to the other color tokens
                      if (
                        tokenName.startsWith('color.background') ||
                        tokenName.startsWith('color.transparent')
                      ) {
                        return stateTokens.map(
                          (
                            stateToken: GenericDesignTokensCollectionToken,
                          ): CssVariableDeclaration => {
                            const sourceCssVariable: string =
                              segmentsReferenceToCssVariableReference(stateToken.name, cssOptions);

                            const sourceAlphaCssVariable: string =
                              segmentsReferenceToCssVariableReference(
                                [...stateToken.name, 'a'],
                                cssOptions,
                              );

                            const destinationCssVariable: string =
                              segmentsReferenceToCssVariableReference(token.name, cssOptions);

                            const destinationAlphaCssVariable: string =
                              segmentsReferenceToCssVariableReference(
                                [...token.name, 'a'],
                                cssOptions,
                              );

                            return {
                              name: DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                                'background-color',
                                ...token.name.slice(2),
                                'state',
                                ...stateToken.name.slice(2),
                              ]),
                              value: dedent`
                                color-mix(
                                  in srgb,
                                  rgb(from ${sourceCssVariable} r g b / 100%) calc(${sourceAlphaCssVariable} * 100%),
                                  rgb(from ${destinationCssVariable} r g b / 100%)
                                    calc(${destinationAlphaCssVariable} * (1 - ${sourceAlphaCssVariable}) * 100%)
                                )
                              `,
                              description: `State effect ${JSON.stringify(sourceCssVariable)} applied to ${JSON.stringify(destinationCssVariable)}${stateToken.description === undefined ? '' : `: ${stateToken.description}`}`,
                              deprecated: token.deprecated || stateToken.deprecated,
                            };
                          },
                        );
                      }

                      return [];
                    }),
                  ];
                } else if (tokenName.startsWith('font.family')) {
                  // --font-*
                  return [
                    generateTailwindToken(
                      token,
                      DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['font', ...token.name.slice(2)]),
                    ),
                  ];
                } else if (tokenName.startsWith('text.')) {
                  // --text-*
                  if (tokenName.endsWith('size')) {
                    return [
                      generateTailwindToken(
                        token,
                        RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                          'text',
                          ...token.name.slice(1, -1),
                        ]),
                      ),
                    ];
                  } else if (tokenName.endsWith('line-height')) {
                    return [
                      generateTailwindToken(
                        token,
                        RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                          'text',
                          ...token.name.slice(1, -1),
                          '',
                          'line-height',
                        ]),
                      ),
                    ];
                  }
                } else if (tokenName.startsWith('font.weight')) {
                  // --font-weight-*
                  return [
                    generateTailwindToken(
                      token,
                      DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                        'font',
                        'weight',
                        ...token.name.slice(2),
                      ]),
                    ),
                  ];
                } else if (tokenName.startsWith('font.letter-spacing')) {
                  // --tracking-*
                  return [
                    generateTailwindToken(
                      token,
                      DEFAULT_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                        'tracking',
                        ...token.name.slice(2),
                      ]),
                    ),
                  ];
                } else if (tokenName.startsWith('icon.size')) {
                  // --text-* -> --text-icon-*
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                        'text',
                        'icon',
                        ...token.name.slice(2),
                      ]),
                    ),
                  ];
                } else if (tokenName.startsWith('radius')) {
                  // --radius-*
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['radius', ...token.name.slice(1)]),
                    ),
                  ];
                } else if (tokenName.startsWith('border.') && tokenName.endsWith('.width')) {
                  // --border-width-* (t2 `border.{scale}.width` -> `--border-width-{scale}`)
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                        'border',
                        'width',
                        ...token.name.slice(1, -1),
                      ]),
                    ),
                    // bind the outline width to the same token (`--outline-width-{scale}`)
                    ...block((): readonly CssVariableDeclaration[] => {
                      // NOTE: `outline-none` is an outline STYLE utility built into the engine:
                      //  binding `--outline-width-none` would merge an outline width into it.
                      if (tokenName.startsWith('border.none.width')) {
                        return [];
                      }

                      return [
                        generateTailwindToken(
                          token,
                          RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION([
                            'outline',
                            'width',
                            ...token.name.slice(1, -1),
                          ]),
                        ),
                      ];
                    }),
                  ];
                } else if (tokenName.startsWith('shadow')) {
                  // --shadow-*
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['shadow', ...token.name.slice(1)]),
                    ),
                  ];
                } else if (tokenName.startsWith('blur')) {
                  // --blur-*
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['blur', ...token.name.slice(1)]),
                    ),
                  ];
                } else if (tokenName.startsWith('opacity')) {
                  // --opacity-*
                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['opacity', ...token.name.slice(1)]),
                    ),
                  ];
                } else if (tokenName.startsWith('spacing')) {
                  // --spacing-*
                  spacingTokenKeys.push(token.name.slice(1).join('-'));

                  return [
                    generateTailwindToken(
                      token,
                      RAW_GENERATE_CSS_VARIABLE_NAME_FUNCTION(['spacing', ...token.name.slice(1)]),
                    ),
                  ];
                }
              }

              return [];
            },
          ),
      ];

      // NOTE: `spacing.none` feeds the functional `max-w`/`max-h` fallback chain
      // (`--max-width-*` → `--spacing-*`) and would shadow the built-in static utilities
      // `max-w-none`/`max-h-none` with a zero max-size (the last declaration wins), so
      // matching theme keys are bound to keep the statics resolving `none`.
      const allThemeVariableDeclarations: readonly CssVariableDeclaration[] = [
        ...themeVariableDeclarations,
        ...block((): readonly CssVariableDeclaration[] => {
          return spacingTokenKeys.includes('none') ? MAX_SIZE_NONE_THEME_KEYS : [];
        }),
      ];

      // NOTE: theme modifiers (dark/light) only swap `--esds-color-*`, so spacing, radius
      // and border width values are literals or references to theme-invariant variables.
      // They must NOT be inlined: `@theme inline` substitutes values in utilities and drops
      // the variables from the Theme object, hiding them from value-resolution tooling.
      const themeInvariantVariables: string = cssVariableDeclarationsToString(
        allThemeVariableDeclarations.filter((declaration: CssVariableDeclaration): boolean => {
          return isThemeInvariant(declaration);
        }),
      );

      const swappableVariables: string = cssVariableDeclarationsToString(
        allThemeVariableDeclarations.filter((declaration: CssVariableDeclaration): boolean => {
          return !isThemeInvariant(declaration);
        }),
      );

      return [
        wrapCssVariableDeclarationsWithCssSelector(themeInvariantVariables, '@theme'),
        wrapCssVariableDeclarationsWithCssSelector(swappableVariables, '@theme inline'),
      ].join('\n');
    });

    const valueGuards: readonly string[] = [
      ...NUMERIC_VALUE_GUARDS,
      ...buildNamedSizingValueGuards(spacingTokenKeys),
    ];

    const components: string = await logger.asyncTask('components', async () => {
      let content: string = '';

      for await (const entry of glob(`${componentsSourceDirectory}/**/*.tailwind.css`)) {
        const componentName: string = basename(entry, '.tailwind.css');
        if (content !== '') {
          content += '\n';
        }
        content += dedent`
          /*
            ${toSnakeCase(componentName).toUpperCase()} 
          */
          
          ${await readTextFile(entry)}
        `;
      }

      return content;
    });

    await Promise.all([
      writeTextFileSafe(
        `${outputDirectory}/web/tailwind.css`,
        dedent`
          ${CSS_AUTO_GENERATED_FILE_HEADER}
          
          /*
            TOKENS
          */

          ${theme}
          
          /*
            VALUE GUARDS
          */
          
          ${valueGuards.join('\n')}
          
          /*
            COMPONENTS
          */
          
          ${components}
        `,
      ),
    ]);
  });
}

/* INTERNAL */

function isTailwindToken(token: GenericDesignTokensCollectionToken): boolean {
  return (
    token.files.every(
      (file: string): boolean => !file.includes(T1_DIRECTORY_NAME),
    ) /* not a T1 token */ || token.name.join('.').startsWith('color.transparent')
  );
}

function isThemeInvariant(declaration: CssVariableDeclaration): boolean {
  return (
    declaration.name.startsWith('--spacing') ||
    declaration.name.startsWith('--radius') ||
    declaration.name.startsWith('--border-width') ||
    declaration.name.startsWith('--outline-width') ||
    MAX_SIZE_NONE_THEME_KEYS.some(
      (themeKey: CssVariableDeclaration): boolean => themeKey.name === declaration.name,
    )
  );
}

// NOTE: named spacing tokens (`--spacing-md`, ...) feed the spacing utilities (`p-md`,
// `gap-md`, ...) AND the sizing utilities (`w-md`, `h-lg`, `size-2xl`, ...): the sizing
// utilities resolve `--width-*` → `--spacing-*` → `--container-*` in order. The DS keeps
// dimensions token-free (see the T2/Sizing docs page), so sizing utilities must not
// resolve from the spacing namespace. Namespace keys cannot block that resolution
// (`initial` keys are skipped by the engine, which falls through to `--spacing-*`), so
// we block the plain candidates' generation with `@source not inline()`, like the
// numeric guards above. The candidate list is generated from the spacing tokens so it
// stays in sync with the scale. Known limitations, same as the numeric guards:
// variant-prefixed forms (`hover:w-md`) still compile, and editors keep suggesting the
// utilities.
const NAMED_SIZING_UTILITY_PREFIXES: readonly string[] = ['w', 'min-w', 'h', 'min-h', 'size'];

// NOTE: `max-w-none` and `max-h-none` are built-in static utilities (`max-width: none` /
// `max-height: none`) that remove maximum-size constraints: they must keep working, so
// the `none` spacing key is not guarded for these prefixes (see
// `buildNamedSizingValueGuards`), and matching theme keys are bound to keep the statics'
// semantics winning over the functional fallback (see `MAX_SIZE_NONE_THEME_KEYS`).
const NAMED_MAX_SIZING_UTILITY_PREFIXES: readonly string[] = ['max-w', 'max-h'];

// NOTE: bound when a `spacing.none` token exists. The functional `max-w`/`max-h`
// utilities resolve `--max-width-*`/`--max-height-*` before `--spacing-*`, so without
// these keys the fallback would resolve `--spacing-none` (zero) and shadow the built-in
// static utilities `max-w-none`/`max-h-none` (the last declaration wins).
const MAX_SIZE_NONE_THEME_KEYS: readonly CssVariableDeclaration[] = [
  { name: '--max-width-none', value: 'none' },
  { name: '--max-height-none', value: 'none' },
];

function buildNamedSizingValueGuards(spacingKeys: readonly string[]): readonly string[] {
  if (spacingKeys.length === 0) {
    return [];
  }

  // `none` is excluded from the max sizing prefixes so the built-in static utilities
  // `max-w-none`/`max-h-none` keep being generated.
  const maxSizeKeys: readonly string[] = spacingKeys.filter(
    (key: string): boolean => key !== 'none',
  );

  return [
    `@source not inline("{${NAMED_SIZING_UTILITY_PREFIXES.join(',')}}-{${spacingKeys.join(',')}}");`,
    ...(maxSizeKeys.length === 0
      ? []
      : [
          `@source not inline("{${NAMED_MAX_SIZING_UTILITY_PREFIXES.join(',')}}-{${maxSizeKeys.join(',')}}");`,
        ]),
  ];
}
