<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        open: boolean;
        title: string;
        children: Snippet;
        actions?: Snippet;
    }

    let { open = $bindable(), title, children, actions }: Props = $props();

    const uid = $props.id();
    let dialog: HTMLDialogElement | undefined = $state();

    $effect(() => {
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    });
</script>

<dialog
    bind:this={dialog}
    class="m-auto w-[90%] max-w-dialog rounded-xl border border-muted bg-surface p-24 text-primary backdrop:bg-black/70"
    aria-labelledby="{uid}-title"
    onclose={() => (open = false)}
>
    <h2 id="{uid}-title" class="mb-12 text-lg">{title}</h2>
    {@render children()}
    {#if actions}
        <div class="mt-24 flex gap-12">{@render actions()}</div>
    {/if}
</dialog>
