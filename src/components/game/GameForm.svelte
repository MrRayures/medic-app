<script lang="ts">
    import type { NewGameInput } from '@lib/game/createGame';
    import { Button, Checkbox, Field, Input } from '../ui';

    interface Props {
        defaults: { healTime: number; death: boolean };
        onsubmit: (input: NewGameInput) => void;
    }

    const { defaults, onsubmit }: Props = $props();

    let name = $state('');
    let location = $state('');
    // Form fields start from the saved settings, then belong to the user
    // svelte-ignore state_referenced_locally
    let healTime = $state(defaults.healTime);
    // svelte-ignore state_referenced_locally
    let death = $state(defaults.death);

    function submit(event: SubmitEvent): void {
        event.preventDefault();
        if (!name.trim()) return;
        onsubmit({ name, location, healTime: Number(healTime), death });
    }
</script>

<form class="flex flex-col gap-20" onsubmit={submit}>
    <Field id="game_name" label="Nom de la partie" note="(obligatoire)">
        <Input id="game_name" type="text" bind:value={name} required autocomplete="off" />
    </Field>

    <Field id="game_location" label="Lieu">
        <Input id="game_location" type="text" bind:value={location} autocomplete="off" />
    </Field>

    <Field
        id="game_heal_time"
        label="Temps de soin moyen"
        note="(en secondes)"
        hint="Par défaut 30s. Affecte les temps de diagnostic et de soins."
    >
        <Input
            id="game_heal_time"
            type="number"
            min="5"
            step="1"
            bind:value={healTime}
            aria-describedby="game_heal_time-hint"
        />
    </Field>

    <Checkbox
        id="game_death"
        bind:checked={death}
        label="Mort active ?"
        hint="Active le risque de décéder d'une blessure grave."
    />

    <div class="mt-24 flex flex-wrap gap-12">
        <Button type="submit" variant="primary">Créer la partie</Button>
        <Button href="/">Annuler</Button>
    </div>
</form>
