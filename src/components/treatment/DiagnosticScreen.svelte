<script lang="ts">
    import {
        getCurrentGame,
        getMergedInjuries,
        getMergedLocalisations,
        updatePlayer,
    } from '@data/db';
    import type { Game, Injury, Localisation, Player } from '@data/schema';
    import { currentPatient, diagnose, diagnosisDuration } from '@lib/game/treatment';
    import NoGame from '../game/NoGame.svelte';
    import Diagnostic from './Diagnostic.svelte';
    import { leaveToDashboard, pageParams, replaceWith } from './flow';

    interface Flow {
        game: Game;
        patient: Player;
        zone: Localisation;
        protection: boolean;
        injuries: Injury[];
    }

    let flow: Flow | null | undefined = $state();

    async function load(): Promise<void> {
        const params = pageParams();
        const [game, localisations, injuries] = await Promise.all([
            getCurrentGame(),
            getMergedLocalisations(),
            getMergedInjuries(),
        ]);
        const patient = game && currentPatient(game);
        const zone = localisations.find((l) => l.id === params.get('zone'));
        if (!game) flow = null;
        else if (!patient || !zone) await leaveToDashboard();
        else
            flow = {
                game,
                patient,
                zone,
                protection: params.get('protection') === 'true',
                injuries,
            };
    }

    $effect(() => {
        load();
    });

    async function finish(): Promise<void> {
        if (!flow) return;
        const { game, patient, zone, protection, injuries } = flow;
        const result = diagnose(zone, protection, game.settings.death, injuries);
        if (!result) return leaveToDashboard();
        const injury = result.injury.id;
        if (result.dead) {
            await updatePlayer(game.id, patient.id, { injury, dead: true, treated: true });
            return replaceWith('/game/resultat', { dead: 'true', injury });
        }
        await updatePlayer(game.id, patient.id, { injury });
        return replaceWith('/game/soin', { injury });
    }
</script>

{#if flow === null}
    <NoGame />
{:else if flow}
    <Diagnostic duration={diagnosisDuration(flow.game.settings.healTime)} onend={finish} />
{/if}
