<script lang="ts">
    import { getCurrentGame, getMergedInjuries, saveGame } from '@data/db';
    import { startPatient } from '@lib/game/patients';
    import { pageParams, replaceWith } from './flow';
    import TreatmentResult from './TreatmentResult.svelte';

    interface Result {
        dead: boolean;
        injuryName?: string;
    }

    let result: Result | undefined = $state();

    async function load(): Promise<void> {
        const params = pageParams();
        const injuries = await getMergedInjuries();
        result = {
            dead: params.get('dead') === 'true',
            injuryName: injuries.find((i) => i.id === params.get('injury'))?.name,
        };
    }

    $effect(() => {
        load();
    });

    async function newPatient(): Promise<void> {
        const game = await getCurrentGame();
        if (!game) return replaceWith('/game/load');
        await saveGame(startPatient(game).game);
        await replaceWith('/game/localisation');
    }
</script>

{#if result}
    <TreatmentResult dead={result.dead} injuryName={result.injuryName} onnewpatient={newPatient} />
{/if}
