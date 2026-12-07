<script lang="ts">
    import { getCurrentGame, getMergedLocalisations, updatePlayer } from '@data/db';
    import type { Game, Localisation, Player } from '@data/schema';
    import { currentPatient } from '@lib/game/treatment';
    import NoGame from '../game/NoGame.svelte';
    import BodySelector from './BodySelector.svelte';
    import { leaveToDashboard, replaceWith } from './flow';

    interface Flow {
        game: Game;
        patient: Player;
        localisations: Localisation[];
    }

    let flow: Flow | null | undefined = $state();

    async function load(): Promise<void> {
        const [game, localisations] = await Promise.all([
            getCurrentGame(),
            getMergedLocalisations(),
        ]);
        const patient = game && currentPatient(game);
        if (!game) flow = null;
        else if (!patient) await leaveToDashboard();
        else flow = { game, patient, localisations };
    }

    $effect(() => {
        load();
    });

    async function select(zone: string, protection: boolean): Promise<void> {
        if (!flow) return;
        await updatePlayer(flow.game.id, flow.patient.id, { localisation: zone, protection });
        await replaceWith('/game/diagnostic', { zone, protection: String(protection) });
    }
</script>

{#if flow === null}
    <NoGame />
{:else if flow}
    <BodySelector localisations={flow.localisations} onselect={select} />
{/if}
