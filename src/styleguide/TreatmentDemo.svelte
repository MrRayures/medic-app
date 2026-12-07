<script lang="ts">
    import { DEFAULT_INJURIES } from '@data/defaults/injuries';
    import { DEFAULT_LOCALISATIONS } from '@data/defaults/localisations';
    import BodySelector from '../components/treatment/BodySelector.svelte';
    import CountdownTimer from '../components/treatment/CountdownTimer.svelte';
    import Diagnostic from '../components/treatment/Diagnostic.svelte';
    import TreatChecklist from '../components/treatment/TreatChecklist.svelte';
    import TreatmentResult from '../components/treatment/TreatmentResult.svelte';
    import { Button, SectionTitle } from '../components/ui';

    const fracture = DEFAULT_INJURIES.find((i) => i.id === 'fracture') ?? DEFAULT_INJURIES[0];
    let lastAction = $state('—');
    // Bumping a run remounts the timed demos, which start on mount
    let run = $state(0);
</script>

<p class="text-sm text-muted" aria-live="polite">Dernière action : {lastAction}</p>
<Button size="sm" class="self-start" onclick={() => run++}>Relancer les minuteurs</Button>

<div class="flex flex-col gap-16">
    <SectionTitle>BodySelector</SectionTitle>
    <BodySelector
        localisations={[...DEFAULT_LOCALISATIONS]}
        onselect={(zone, protection) => (lastAction = `zone ${zone}, protection ${protection}`)}
    />
</div>

{#key run}
    <div class="flex flex-col gap-16">
        <SectionTitle>Diagnostic (5 s)</SectionTitle>
        <Diagnostic duration={5} onend={() => (lastAction = 'diagnostic terminé')} />
    </div>

    <div class="flex flex-col gap-16">
        <SectionTitle>CountdownTimer (3 s)</SectionTitle>
        <CountdownTimer duration={3} onend={() => (lastAction = 'minuteur terminé')} />
    </div>

    {#if fracture}
        <div class="flex flex-col gap-16">
            <SectionTitle>TreatChecklist (fracture, 2 s par étape)</SectionTitle>
            <TreatChecklist
                steps={fracture.steps}
                stepDuration={2}
                onstep={(step) => (lastAction = `étape « ${step.title} »`)}
                oncomplete={() => (lastAction = 'soin terminé')}
            />
        </div>
    {/if}
{/key}

<div class="flex flex-col gap-16">
    <SectionTitle>TreatmentResult (soigné / décédé)</SectionTitle>
    <TreatmentResult
        dead={false}
        injuryName="Fracture"
        onnewpatient={() => (lastAction = 'nouveau patient')}
    />
    <TreatmentResult
        dead={true}
        injuryName="Arrêt cardiaque"
        onnewpatient={() => (lastAction = 'nouveau patient')}
    />
</div>
