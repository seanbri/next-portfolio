import css from '@eslint/css'
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import { tailwind4 } from 'tailwind-csstree'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ['src/**/*.tsx'],
    rules: {
      'react/jsx-no-literals': [
        'error',
        { allowedStrings: ['©', '↗', '→', 'LinkedIn', 'GitHub'] },
      ],
    },
  },
  // The checks of Tailwind CSS IntelliSense, as errors and with fixes where there is one. Class
  // order stays with prettier-plugin-tailwindcss.
  {
    files: ['src/**/*.css'],
    plugins: { css },
    language: 'css/css',
    languageOptions: { customSyntax: tailwind4 },
    rules: {
      'css/no-invalid-at-rules': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx,css}'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/app/globals.css',
        detectComponentClasses: true,
        rootFontSize: 16,
        // Class strings that are kept in a constant, such as `titleStyle` and `buttonStyles`.
        selectors: {
          extends: [
            {
              kind: 'variable',
              name: '^.*Styles?$',
              match: [{ type: 'strings' }, { type: 'objectValues' }],
            },
          ],
        },
      },
    },
    rules: {
      'better-tailwindcss/enforce-canonical-classes': [
        'error',
        { collapse: false },
      ],
      'better-tailwindcss/enforce-consistent-variant-order': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-unknown-classes': 'error',
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'playwright-report/**',
    'test-results/**',
  ]),
])
