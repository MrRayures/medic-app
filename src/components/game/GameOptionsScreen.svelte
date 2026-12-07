<script lang="ts">
    import { navigate } from 'astro:transitions/client';
    import { getCurrentGame, saveGame } from '@data/db';
    import type { Game } from '@data/schema';
    import { normalizeHealTime } from '@lib/game/createGame';
    import type { NewGameInput } from '@lib/game/createGame';
    import GameOptionsForm from './GameOptionsForm.svelte';
    import NoGame from './NoGame.svelte';

    let game: Game | null | undefined = $state();

    $effect(() => {
        getCurrentGame().then((value) => (game = value ?? null));
    });

    async function save(input: NewGameInput): Promise<void> {
        if (!game) return;
        const current = $state.snapshot(game);
        await saveGame({
            ...current,
            name: input.name.trim(),
            location: input.location.trim(),
            settings: {
                ...current.settings,
                healTime: normalizeHealTime(input.healTime),
                death: input.death,
            },
        });
        await navigate('/game/');
    }
</script>

{#if game === null}
    <NoGame />
{:else if game}
    <GameOptionsForm {game} onsubmit={save} />
{/if}
