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
            spacing: {
                4: '0.4rem',
                8: '0.8rem',
                12: '1.2rem',
                16: '1.6rem',
                24: '2.4rem',
                32: '3.2rem',
                48: '4.8rem',
                64: '6.4rem',
            },
        },
    },
    plugins: [],
};
