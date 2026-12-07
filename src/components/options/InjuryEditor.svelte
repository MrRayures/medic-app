<script lang="ts">
    import type { Injury, Localisation } from '@data/schema';
    import { Badge, Button, Card, Icon, SectionTitle } from '../ui';
    import { iconNames } from '../ui/Icon.svelte';

    interface Props {
        injuries: Injury[];
        localisations: Localisation[];
        onexport: () => void;
        onimport: (file: File) => void;
        onreset: () => void;
        /** Message shown when the last import failed */
        error?: string;
    }

    const { injuries, localisations, onexport, onimport, onreset, error }: Props = $props();

    const errorId = $props.id();
    let fileInput: HTMLInputElement | undefined = $state();

    function pick(event: Event): void {
        if (!(event.currentTarget instanceof HTMLInputElement)) return;
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) onimport(file);
    }
</script>

<div class="flex flex-col gap-32">
    <section class="flex flex-col gap-12">
        <SectionTitle>Blessures ({injuries.length})</SectionTitle>
        <ul class="flex flex-col gap-6">
            {#each injuries as injury (injury.id)}
                <Card as="li" class="flex flex-wrap items-center gap-8 text-sm">
                    {#if iconNames.includes(injury.id)}
                        <Icon name={injury.id} size={20} />
                    {/if}
                    <span>{injury.name}</span>
                    <Badge>{injury.steps.length} étape(s)</Badge>
                    {#if injury.death}<Badge tone="danger">Létale</Badge>{/if}
                </Card>
            {/each}
        </ul>
    </section>

    <section class="flex flex-col gap-12">
        <SectionTitle>Zones corporelles ({localisations.length})</SectionTitle>
        <ul class="flex flex-col gap-6">
            {#each localisations as localisation (localisation.id)}
                <Card as="li" class="flex items-center justify-between gap-8 text-sm">
                    <span>{localisation.name}</span>
                    <Badge>{localisation.injury.length} blessures</Badge>
                </Card>
            {/each}
        </ul>
    </section>

    <section class="flex flex-col gap-12">
        <SectionTitle>Données</SectionTitle>
        <div class="flex flex-wrap gap-12">
            <Button onclick={onexport}>Exporter (JSON)</Button>
            <Button onclick={() => fileInput?.click()}>Importer</Button>
            <Button variant="danger" onclick={onreset}>Réinitialiser</Button>
        </div>
        <input
            bind:this={fileInput}
            type="file"
            accept=".json,application/json"
            class="hidden"
            aria-label="Fichier de sauvegarde JSON"
            aria-describedby={error ? errorId : undefined}
            onchange={pick}
        />
        <p id={errorId} class="text-sm text-danger" aria-live="polite">{error ?? ''}</p>
    </section>
</div>
