<script lang="ts">
    import { ProgressBar } from '../ui';
    import { countdown } from './countdown.svelte';

    interface Props {
        /** Duration in seconds; the diagnosis starts when the component mounts */
        duration: number;
        onend: () => void;
    }

    const { duration, onend }: Props = $props();

    const MESSAGES = [
        'Connexion aux serveurs...',
        'Optimisation des assets...',
        'Préparation du café...',
        'Mise à jour des seringues...',
        'Préparation des bandages...',
        'Winter is coming...',
        'Consultation du manuel...',
    ];
    const THRESHOLDS = [0.2, 0.5, 0.8];

    const timer = countdown(
        () => duration,
        () => onend(),
    );
    const stage = $derived(THRESHOLDS.filter((t) => timer.ratio >= t).length);
    let message = $state('Merci de patienter...');

    $effect(() => {
        if (stage > 0) message = MESSAGES[Math.floor(Math.random() * MESSAGES.length)] ?? '';
    });
</script>

<div class="flex flex-col items-center gap-16 pt-48">
    <ProgressBar value={timer.ratio} label="Diagnostic en cours" />
    <p class="text-center text-sm text-muted" aria-live="polite">{message}</p>
    <p class="text-xl font-bold text-secondary">{Math.floor(timer.ratio * 100)}%</p>
</div>
