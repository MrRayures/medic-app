<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        /** id of the control, used by the label */
        id: string;
        label: string;
        /** Muted text after the label, e.g. "(obligatoire)" */
        note?: string;
        hint?: string;
        children: Snippet;
    }

    const { id, label, note, hint, children }: Props = $props();
</script>

<div class="flex flex-col gap-6">
    <label class="text-sm font-medium" for={id}>
        {label}
        {#if note}<em class="font-normal text-muted">{note}</em>{/if}
    </label>
    {@render children()}
    {#if hint}<p class="text-xs leading-snug text-muted" id="{id}-hint">{hint}</p>{/if}
</div>
