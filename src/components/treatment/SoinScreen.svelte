<script lang="ts">
    import { getCurrentGame, getMergedInjuries, getSettings, updatePlayer } from '@data/db';
    import type { Game, Injury, InjuryStep, Player } from '@data/schema';
    import { speak, stopSpeaking } from '@lib/speech';
    import { currentPatient, stepDuration } from '@lib/game/treatment';
    import NoGame from '../game/NoGame.svelte';
    import { PageTitle } from '../ui';
    import { iconNames } from '../ui/Icon.svelte';
    import { leaveToDashboard, pageParams, replaceWith } from './flow';
    import TreatChecklist from './TreatChecklist.svelte';

    interface Flow {
        game: Game;
        patient: Player;
        injury: Injury;
        voice?: string;
    }

    let flow: Flow | null | undefined = $state();
    let completed = false;

    async function load(): Promise<void> {
        const injuryId = pageParams().get('injury');
        const [game, injuries, settings] = await Promise.all([
            getCurrentGame(),
            getMergedInjuries(),
            getSettings(),
        ]);
        const patient = game && currentPatient(game);
        const injury = injuries.find((i) => i.id === injuryId);
        if (!game) flow = null;
        else if (!patient || !injury) await leaveToDashboard();
        else flow = { game, patient, injury, voice: settings.voice };
    }

    $effect(() => {
        load();
        // Leaving mid-treatment stops the instructions; the final message is let through
        return () => {
            if (!completed) stopSpeaking();
        };
    });

    function readStep(step: InjuryStep): void {
        speak(step.title, flow?.voice);
    }

    async function complete(): Promise<void> {
        if (!flow || completed) return;
        completed = true;
        speak('Traitement terminé', flow.voice);
        await updatePlayer(flow.game.id, flow.patient.id, { treated: true, dead: false });
        await replaceWith('/game/resultat', { dead: 'false', injury: flow.injury.id });
    }
</script>

{#if flow === null}
    <PageTitle>Soin</PageTitle>
    <NoGame />
{:else if flow}
    <PageTitle icon={iconNames.includes(flow.injury.id) ? flow.injury.id : undefined}>
        {flow.injury.name}
    </PageTitle>
    <TreatChecklist
        steps={flow.injury.steps}
        stepDuration={stepDuration(flow.game.settings.healTime, flow.injury.steps.length)}
        onstep={readStep}
        oncomplete={complete}
    />
{/if}
