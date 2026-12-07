<script lang="ts">
    import type { GameStats } from '@lib/game/stats';
    import { Card } from '../ui';

    interface Props {
        stats: GameStats;
    }

    const { stats }: Props = $props();

    const rows = $derived<[string, string | number][]>([
        ['Total patients', stats.total],
        ['Soigné(s)', stats.healed],
        ['Décédé(s)', stats.dead],
        ['Zone la plus touchée', stats.topLocalisation],
        ['Blessure la plus courante', stats.topInjury],
        ['Avec protection balistique', `${stats.protectedPct}%`],
    ]);
</script>

<dl class="flex flex-col gap-12">
    {#each rows as [label, value] (label)}
        <Card class="flex justify-between gap-16 text-sm">
            <dt>{label}</dt>
            <dd class="text-right font-bold">{value}</dd>
        </Card>
    {/each}
</dl>
