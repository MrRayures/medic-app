<script lang="ts">
    import { Button, Field, Select } from '../ui';

    interface Props {
        /** Available voices; null when speech synthesis is not supported */
        voices: SpeechSynthesisVoice[] | null;
        value: string;
        onchange: (name: string) => void;
        ontest: () => void;
    }

    const { voices, value, onchange, ontest }: Props = $props();

    const id = $props.id();
    const frVoices = $derived(voices?.filter((v) => v.lang.startsWith('fr')) ?? []);
    const otherVoices = $derived(voices?.filter((v) => !v.lang.startsWith('fr')) ?? []);

    function change(event: Event): void {
        if (event.currentTarget instanceof HTMLSelectElement) onchange(event.currentTarget.value);
    }
</script>

{#if voices === null}
    <p class="text-sm text-muted">Synthèse vocale non disponible sur cet appareil.</p>
{:else}
    <div class="flex flex-col gap-12">
        <Field
            {id}
            label="Voix de synthèse"
            hint="Voix utilisée pour lire les instructions de soin."
        >
            <Select {id} {value} onchange={change}>
                <option value="">Par défaut</option>
                {#if frVoices.length > 0}
                    <optgroup label="Français">
                        {#each frVoices as voice (voice.name)}
                            <option value={voice.name}>{voice.name}</option>
                        {/each}
                    </optgroup>
                {/if}
                {#if otherVoices.length > 0}
                    <optgroup label="Autres">
                        {#each otherVoices as voice (voice.name)}
                            <option value={voice.name}>{voice.name} ({voice.lang})</option>
                        {/each}
                    </optgroup>
                {/if}
            </Select>
        </Field>
        <Button size="sm" class="self-start" onclick={ontest}>Tester la voix</Button>
    </div>
{/if}
