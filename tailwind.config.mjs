/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{astro,html,js,ts}'],
    theme: {
        extend: {
            colors: {
                primary: '#ffffff',
                secondary: '#2dedf5',
                bg: '#111111',
                surface: '#1a1a2e',
                muted: '#888888',
                danger: '#ff4444',
                success: '#44ff88',
            },
            fontFamily: {
                primary: ['"Fira Code"', 'monospace'],
            },
            fontSize: {
                xs: 'clamp(1rem, 0.5vw + 0.8rem, 1.2rem)',
                sm: 'clamp(1.2rem, 0.5vw + 1rem, 1.4rem)',
                base: 'clamp(1.4rem, 0.5vw + 1.2rem, 1.6rem)',
                lg: 'clamp(1.8rem, 1vw + 1.4rem, 2.4rem)',
                xl: 'clamp(2.4rem, 1.5vw + 1.8rem, 3.2rem)',
            },
            // Root font-size is 62.5%: keys are px values (gap-16 = 1.6rem = 16px)
            spacing: {
                2: '0.2rem',
                4: '0.4rem',
                6: '0.6rem',
                8: '0.8rem',
                10: '1rem',
                12: '1.2rem',
                16: '1.6rem',
                20: '2rem',
                24: '2.4rem',
                32: '3.2rem',
                36: '3.6rem',
                40: '4rem',
                48: '4.8rem',
                64: '6.4rem',
            },
            borderRadius: {
                sm: '0.4rem',
                md: '0.6rem',
                lg: '0.8rem',
                xl: '1.2rem',
            },
            maxWidth: {
                content: '48rem',
            },
            zIndex: {
                above: '1',
                sticky: '50',
                fixed: '100',
                overlay: '5000',
                modal: '6000',
            },
        },
    },
    plugins: [],
};
