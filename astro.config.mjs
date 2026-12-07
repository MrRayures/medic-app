import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';

/**
 * Dev-only styleguide at /styleguide: never part of the production build
 * nor of the PWA precache.
 * @returns {import('astro').AstroIntegration}
 */
function styleguide() {
    return {
        name: 'medic-styleguide',
        hooks: {
            'astro:config:setup': ({ command, injectRoute }) => {
                if (command !== 'dev') return;
                injectRoute({ pattern: '/styleguide', entrypoint: './src/styleguide/index.astro' });
            },
        },
    };
}

export default defineConfig({
    output: 'static',
    // Astro 7 defaults to 'jsx', which drops whitespace between inline elements
    compressHTML: true,
    integrations: [
        svelte(),
        styleguide(),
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
                // Treatment pages carry their state in the query (?injury=…): match the
                // precached page whatever the parameters
                ignoreURLParametersMatching: [/.*/],
            },
            // Precache pages under both /game/stats and /game/stats/ (directory build format);
            // the plugin alone keeps only the slashless form
            experimental: { directoryAndTrailingSlashHandler: true },
        }),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
});
