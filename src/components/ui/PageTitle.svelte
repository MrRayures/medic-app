<script lang="ts">
    import type { Snippet } from 'svelte';
    import Icon from './Icon.svelte';

    interface Props {
        icon?: string;
        children: Snippet;
    }

    const { icon, children }: Props = $props();
</script>

<h1 class="mb-24 flex items-center gap-12 text-xl font-bold">
    {#if icon}<Icon name={icon} size={32} />{/if}
    {@render children()}
</h1>
