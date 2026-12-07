<script lang="ts">
    import { navigate } from 'astro:transitions/client';
    import { deleteGame, getAllGames, setCurrentGameId } from '@data/db';
    import type { Game } from '@data/schema';
    import GameList from './GameList.svelte';

    let games: Game[] | undefined = $state();

    $effect(() => {
        getAllGames().then((value) => (games = value));
    });

    async function load(id: string): Promise<void> {
        await setCurrentGameId(id);
        await navigate('/game/');
    }

    async function remove(id: string): Promise<void> {
        await deleteGame(id);
        games = games?.filter((game) => game.id !== id);
    }
</script>

{#if games}
    <GameList {games} onload={load} ondelete={remove} />
{/if}
