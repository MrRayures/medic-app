<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        tone?: 'default' | 'danger';
        children: Snippet;
    }

    const { tone = 'default', children }: Props = $props();
</script>

<span
    class={[
        'inline-block rounded-sm border px-8 py-2 text-xs',
        tone === 'danger' ? 'border-danger text-danger' : 'border-muted text-muted',
    ]}
>
    {@render children()}
</span>
