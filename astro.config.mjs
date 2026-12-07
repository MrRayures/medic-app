import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';

export default defineConfig({
    output: 'static',
    // Astro 7 defaults to 'jsx', which drops whitespace between inline elements
    compressHTML: true,
    integrations: [
        svelte(),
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
            generateSW: {
                globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
                navigateFallback: '/game/index.html',
                navigateFallbackAllowlist: [/^\/game\/.+/],
            },
        }),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
});
