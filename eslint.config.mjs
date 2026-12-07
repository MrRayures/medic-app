import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
    { ignores: ['dist/', '.astro/', 'node_modules/', 'dev-dist/'] },
    js.configs.recommended,
    tseslint.configs.strict,
    astro.configs.recommended,
    {
        languageOptions: {
            globals: { ...globals.browser },
        },
        rules: {
            eqeqeq: ['error', 'always'],
            'no-console': ['error', { allow: ['warn', 'error'] }],
            'prefer-const': 'error',
            '@typescript-eslint/consistent-type-imports': 'error',
            '@typescript-eslint/explicit-module-boundary-types': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
        },
    },
    {
        files: ['*.config.{js,mjs,ts}', 'tests/**/*.ts'],
        languageOptions: {
            globals: { ...globals.node },
        },
    },
);
