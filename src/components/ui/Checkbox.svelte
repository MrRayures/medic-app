<script lang="ts">
    interface Props {
        id: string;
        checked?: boolean;
        label: string;
        hint?: string;
    }

    let { id, checked = $bindable(false), label, hint }: Props = $props();
</script>

<div class="flex flex-wrap items-center gap-x-12">
    <input
        {id}
        type="checkbox"
        bind:checked
        class="size-20 cursor-pointer accent-secondary"
        aria-describedby={hint ? `${id}-hint` : undefined}
    />
    <label class="min-h-48 content-center text-sm font-medium" for={id}>{label}</label>
    {#if hint}<p class="w-full text-xs leading-snug text-muted" id="{id}-hint">{hint}</p>{/if}
</div>
