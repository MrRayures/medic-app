<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        children: Snippet;
    }

    const { children }: Props = $props();
</script>

<h2 class="mb-12 text-base font-bold">{@render children()}</h2>
