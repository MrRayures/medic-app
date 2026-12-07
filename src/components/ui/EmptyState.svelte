<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        message: string;
        /** Optional actions shown under the message */
        children?: Snippet;
    }

    const { message, children }: Props = $props();
</script>

<div class="flex flex-col items-center gap-16 px-24 py-48 text-center text-muted">
    <p>{message}</p>
    {@render children?.()}
</div>
