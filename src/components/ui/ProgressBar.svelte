<script lang="ts">
    interface Props {
        /** Progress between 0 and 1 (clamped) */
        value: number;
        label: string;
        class?: string;
    }

    const { value, label, class: className = '' }: Props = $props();

    const ratio = $derived(Math.min(1, Math.max(0, value)));
</script>

<div
    class={['h-6 w-full overflow-hidden rounded-sm bg-surface', className]}
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(ratio * 100)}
>
    <div
        class="h-full w-full origin-left bg-secondary transition-[scale] duration-100 ease-linear"
        style:scale="{ratio} 1"
    ></div>
</div>
