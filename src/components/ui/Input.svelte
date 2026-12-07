<script lang="ts">
    import type { HTMLInputAttributes } from 'svelte/elements';

    interface Props extends Omit<HTMLInputAttributes, 'value' | 'class'> {
        id: string;
        value?: string | number;
    }

    let { id, value = $bindable(), ...rest }: Props = $props();
</script>

<input
    {id}
    bind:value
    class="min-h-48 rounded-md border border-muted bg-surface px-16 py-10 text-base text-primary focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-secondary"
    {...rest}
/>
