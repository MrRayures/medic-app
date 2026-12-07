<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        id: string;
        value?: string;
        onchange?: (event: Event) => void;
        children: Snippet;
    }

    let { id, value = $bindable(), onchange, children }: Props = $props();
</script>

<select
    {id}
    bind:value
    {onchange}
    class="min-h-48 w-full min-w-0 rounded-md border border-muted bg-surface px-16 py-10 text-base text-primary focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-secondary"
>
    {@render children()}
</select>
