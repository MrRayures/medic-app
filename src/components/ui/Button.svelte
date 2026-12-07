<script lang="ts" module>
    export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
    export type ButtonSize = 'sm' | 'md' | 'tile';

    const base =
        'inline-flex min-h-48 cursor-pointer items-center justify-center gap-8 rounded-md border font-primary font-medium no-underline transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40';

    const variants: Record<ButtonVariant, string> = {
        primary: 'border-secondary bg-secondary text-bg transition-opacity hover:opacity-85',
        secondary: 'border-muted bg-surface text-primary hover:border-secondary',
        danger: 'border-danger bg-transparent text-danger hover:bg-danger hover:text-bg',
        ghost: 'border-transparent bg-transparent text-muted hover:text-primary',
    };

    const sizes: Record<ButtonSize, string> = {
        sm: 'px-12 py-6 text-xs',
        md: 'px-24 py-12 text-sm',
        tile: 'flex w-full px-24 py-20 text-base',
    };
</script>

<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        variant?: ButtonVariant;
        size?: ButtonSize;
        /** Renders a link instead of a button */
        href?: string;
        type?: 'button' | 'submit';
        disabled?: boolean;
        onclick?: (event: MouseEvent) => void;
        class?: string;
        children: Snippet;
    }

    const {
        variant = 'secondary',
        size = 'md',
        href,
        type = 'button',
        disabled = false,
        onclick,
        class: className = '',
        children,
    }: Props = $props();

    const classes = $derived([base, variants[variant], sizes[size], className]);
</script>

{#if href}
    <a {href} class={classes} {onclick}>{@render children()}</a>
{:else}
    <button {type} class={classes} {disabled} {onclick}>{@render children()}</button>
{/if}
