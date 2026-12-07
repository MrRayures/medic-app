<script lang="ts">
    import { getCurrentGame, getMergedInjuries, getMergedLocalisations } from '@data/db';
    import { computeStats } from '@lib/game/stats';
    import type { GameStats } from '@lib/game/stats';
    import NoGame from './NoGame.svelte';
    import StatsList from './StatsList.svelte';

    let stats: GameStats | null | undefined = $state();

    async function load(): Promise<GameStats | null> {
        const [game, injuries, localisations] = await Promise.all([
            getCurrentGame(),
            getMergedInjuries(),
            getMergedLocalisations(),
        ]);
        return game ? computeStats(game.players, injuries, localisations) : null;
    }

    $effect(() => {
        load().then((value) => (stats = value));
    });
</script>

{#if stats === null}
    <NoGame />
{:else if stats}
    <StatsList {stats} />
{/if}
