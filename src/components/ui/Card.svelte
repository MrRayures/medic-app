<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        as?: 'div' | 'li' | 'article';
        class?: string;
        children: Snippet;
    }

    const { as = 'div', class: className = '', children }: Props = $props();
</script>

<svelte:element this={as} class={['rounded-md bg-surface px-16 py-12', className]}>
    {@render children()}
</svelte:element>
