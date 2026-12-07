import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['fake-indexeddb/auto'],
    },
    resolve: {
        alias: {
            '@data': '/src/data',
            '@elements': '/src/elements',
            '@components': '/src/components',
            '@layouts': '/src/layouts',
            '@styles': '/src/styles',
        },
    },
});
