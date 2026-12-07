<script lang="ts">
    import { Button, Checkbox, Field, Input, ProgressBar, Select } from '../components/ui';

    let name = $state('');
    let healTime = $state(30);
    let voice = $state('');
    let death = $state(false);
    let progress = $state(0.35);
</script>

<form class="flex flex-col gap-20" onsubmit={(event) => event.preventDefault()}>
    <Field id="sg-name" label="Nom de la partie" note="(obligatoire)">
        <Input id="sg-name" type="text" bind:value={name} required autocomplete="off" />
    </Field>
    <Field id="sg-heal" label="Temps de soin moyen" note="(en secondes)" hint="Par défaut 30s.">
        <Input id="sg-heal" type="number" min="5" step="1" bind:value={healTime} />
    </Field>
    <Field id="sg-voice" label="Voix de synthèse">
        <Select id="sg-voice" bind:value={voice}>
            <option value="">Par défaut</option>
            <option value="fr">Français</option>
        </Select>
    </Field>
    <Checkbox
        id="sg-death"
        bind:checked={death}
        label="Mort active ?"
        hint="Active le risque de décéder d'une blessure grave."
    />
    <p class="text-sm text-muted">
        État : « {name || '…'} », {healTime}s, voix « {voice || 'défaut'} », mort {death
            ? 'oui'
            : 'non'}
    </p>

    <div class="flex flex-col gap-12">
        <ProgressBar value={progress} label="Progression de démonstration" />
        <div class="flex gap-12">
            <Button size="sm" onclick={() => (progress = Math.max(0, progress - 0.1))}>
                −10 %
            </Button>
            <Button size="sm" onclick={() => (progress = Math.min(1, progress + 0.1))}>
                +10 %
            </Button>
        </div>
    </div>
</form>
