<script lang="ts">
    import { navigate } from 'astro:transitions/client';
    import { getSettings, saveGame, setCurrentGameId } from '@data/db';
    import type { AppSettings } from '@data/schema';
    import { createGame } from '@lib/game/createGame';
    import type { NewGameInput } from '@lib/game/createGame';
    import GameForm from './GameForm.svelte';

    let settings: AppSettings | undefined = $state();

    $effect(() => {
        getSettings().then((value) => (settings = value));
    });

    async function create(input: NewGameInput): Promise<void> {
        const game = createGame(input);
        await saveGame(game);
        await setCurrentGameId(game.id);
        await navigate('/game/');
    }
</script>

{#if settings}
    <GameForm defaults={settings} onsubmit={create} />
{/if}
