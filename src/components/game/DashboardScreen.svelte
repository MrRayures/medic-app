<script lang="ts">
    import { navigate } from 'astro:transitions/client';
    import { getCurrentGame, saveGame } from '@data/db';
    import type { Game } from '@data/schema';
    import { startPatient } from '@lib/game/patients';
    import { Button, Icon, PageTitle } from '../ui';
    import NoGame from './NoGame.svelte';
    import PatientList from './PatientList.svelte';

    let game: Game | null | undefined = $state();

    $effect(() => {
        getCurrentGame().then((value) => (game = value ?? null));
    });

    const treated = $derived(game?.players.filter((p) => p.treated) ?? []);
    const dead = $derived(treated.filter((p) => p.dead).length);

    async function treatPlayer(): Promise<void> {
        if (!game) return;
        await saveGame(startPatient($state.snapshot(game)).game);
        await navigate('/game/localisation');
    }
</script>

{#if game === null}
    <PageTitle>Partie en cours</PageTitle>
    <NoGame />
{:else if game}
    <div class="flex flex-col gap-24">
        <div>
            <PageTitle>{game.name}</PageTitle>
            <p class="-mt-16 text-sm text-muted">
                {treated.length - dead} soigné(s) · {dead} décédé(s)
            </p>
        </div>
        <Button variant="primary" size="tile" onclick={treatPlayer}>
            <Icon name="person-standing" size={32} />
            <span>Soigner un joueur</span>
        </Button>
        <PatientList players={game.players} />
    </div>
{/if}
