<script lang="ts">
    import { ProgressBar } from '../ui';
    import { countdown } from './countdown.svelte';

    interface Props {
        /** Duration in seconds; the timer starts when the component mounts */
        duration: number;
        onend: () => void;
    }

    const { duration, onend }: Props = $props();

    const timer = countdown(
        () => duration,
        () => onend(),
    );
</script>

<div class="flex w-full items-center gap-12">
    <ProgressBar value={timer.ratio} label="Temps de l'étape" class="flex-1" />
    <span class="min-w-36 text-right text-xs font-semibold">{Math.floor(timer.ratio * 100)}%</span>
</div>
