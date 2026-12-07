import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['fake-indexeddb/auto'],
        // Deterministic date formatting in tests
        env: { TZ: 'UTC' },
    },
    resolve: {
        alias: {
            '@data': '/src/data',
            '@lib': '/src/lib',
            '@elements': '/src/elements',
            '@components': '/src/components',
            '@layouts': '/src/layouts',
            '@styles': '/src/styles',
        },
    },
});
