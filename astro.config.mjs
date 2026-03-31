import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import AstroPWA from '@vite-pwa/astro';

export default defineConfig({
    output: 'static',
    integrations: [
        tailwind(),
        AstroPWA({
            registerType: 'autoUpdate',
            manifest: {
                name: 'Medic App',
                short_name: 'Medic',
                description: "Assistant medic pour l'airsoft",
                theme_color: '#111111',
                background_color: '#111111',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                icons: [
                    { src: '/web-app-manifest-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/web-app-manifest-512x512.png', sizes: '512x512', type: 'image/png' },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
                navigateFallback: '/game/index.html',
                navigateFallbackAllowlist: [/^\/game\/.+/],
            },
        }),
    ],
    vite: {
        css: {
            preprocessorOptions: {
                scss: {
                    additionalData: `@use "src/styles/tokens" as *;`,
                },
            },
        },
    },
});
