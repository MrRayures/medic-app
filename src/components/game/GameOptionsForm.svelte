<script lang="ts">
    import type { Game } from '@data/schema';
    import type { NewGameInput } from '@lib/game/createGame';
    import { Button, Checkbox, Field, Input } from '../ui';

    interface Props {
        game: Game;
        onsubmit: (input: NewGameInput) => void;
    }

    const { game, onsubmit }: Props = $props();

    // Fields start from the saved game, then belong to the user
    // svelte-ignore state_referenced_locally
    let name = $state(game.name);
    // svelte-ignore state_referenced_locally
    let location = $state(game.location);
    // svelte-ignore state_referenced_locally
    let healTime = $state(game.settings.healTime);
    // svelte-ignore state_referenced_locally
    let death = $state(game.settings.death);

    function submit(event: SubmitEvent): void {
        event.preventDefault();
        onsubmit({ name, location, healTime: Number(healTime), death });
    }
</script>

<form class="flex flex-col gap-20" onsubmit={submit}>
    <Field id="opt_name" label="Nom">
        <Input id="opt_name" type="text" bind:value={name} autocomplete="off" />
    </Field>

    <Field id="opt_location" label="Lieu">
        <Input id="opt_location" type="text" bind:value={location} autocomplete="off" />
    </Field>

    <Field id="opt_heal_time" label="Temps de soin" note="(en secondes)">
        <Input id="opt_heal_time" type="number" min="5" step="1" bind:value={healTime} />
    </Field>

    <Checkbox id="opt_death" bind:checked={death} label="Mort active" />

    <div class="mt-24 flex flex-wrap gap-12">
        <Button type="submit" variant="primary">Sauvegarder</Button>
        <Button href="/game/">Annuler</Button>
    </div>
</form>
