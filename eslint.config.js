// @ts-check
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** @type {import('typescript-eslint').Config[]} */
export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/vendor/**',
      '**/.temp/**',
      '**/playground/dist/**',
      '**/coverage/**',
      'packages/k3ui/custom-elements.json',
      'packages/k3ui/ide/**',
      'packages/k3ui/src/global-tags.d.ts',
      'package-lock.json',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      /* tsc already enforces unused locals/params in k3ui */
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      'no-console': 'off',
      'no-undef': 'off',
      'no-useless-escape': 'off',
      'no-control-regex': 'off',
      'prefer-const': 'off',
      'no-constant-condition': 'off',
    },
  },
  {
    /* Library source: zero `any` (skills/k3ui-compose-port) — tests and the
     * playground keep the escape hatch. */
    files: ['packages/k3ui/src/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    /* Vendored canvas fireworks adaptation (NOTICE.md) — typed incrementally. */
    files: ['packages/k3ui/src/components/animation/firework/firework-engine.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
);