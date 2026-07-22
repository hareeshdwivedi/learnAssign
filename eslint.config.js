import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

/**
 * Flat ESLint config for the React + TypeScript app.
 *
 * `prettier` is listed last so it can turn off any stylistic rules that would
 * otherwise conflict with Prettier — formatting is owned by Prettier, linting
 * by ESLint.
 */
export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Allow intentionally-unused args/vars when prefixed with `_`.
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // The following are React Compiler rules (react-hooks v6). They flag the
      // app's deliberate patterns as false positives, so they're relaxed here
      // while the core `rules-of-hooks` and `exhaustive-deps` stay enforced:
      //  - `set-state-in-effect`: we fetch data in `useEffect` and set it on
      //    resolve (a standard pattern without a data-fetching library).
      //  - `incompatible-library`: React Hook Form's `watch()` is used as
      //    designed and cannot be memoized.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/incompatible-library': 'off',
    },
  },
  // Test files also run in a Node-like environment (Vitest globals).
  {
    files: ['**/*.{test,spec}.{ts,tsx}', 'src/test/**'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  prettier,
);
