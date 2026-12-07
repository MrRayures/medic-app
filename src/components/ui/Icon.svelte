<script lang="ts" module>
    const icons = import.meta.glob<string>('/src/assets/icons/*.svg', {
        query: '?raw',
        import: 'default',
        eager: true,
    });

    const byName: Record<string, string> = Object.fromEntries(
        Object.entries(icons).map(([path, svg]) => [
            path.slice(path.lastIndexOf('/') + 1, -'.svg'.length),
            // Drop XML prolog / doctype so the markup can be inlined
            svg.slice(svg.indexOf('<svg')),
        ]),
    );

    export const iconNames: string[] = Object.keys(byName).sort();

    const sizeClass = {
        16: 'size-16',
        20: 'size-20',
        24: 'size-24',
        32: 'size-32',
        64: 'size-64',
    } as const;

    export type IconSize = keyof typeof sizeClass;
</script>

<script lang="ts">
    interface Props {
        name: string;
        size?: IconSize;
        /** Accessible name; omit for decorative icons */
        label?: string;
        class?: string;
    }

    const { name, size = 24, label, class: className = '' }: Props = $props();

    const svg = $derived(byName[name]);

    $effect(() => {
        if (import.meta.env.DEV && !svg) console.warn(`[Icon] unknown icon "${name}"`);
    });
</script>

{#if svg}
    <span
        class={['inline-flex shrink-0 [&>svg]:size-full', sizeClass[size], className]}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : 'true'}
    >
        <!-- Trusted local SVG files only, never user input -->
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        {@html svg}
    </span>
{/if}
