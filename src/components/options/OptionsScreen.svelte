<script lang="ts">
    import {
        exportAll,
        getMergedInjuries,
        getMergedLocalisations,
        getSettings,
        importAll,
        resetCustom,
        saveSettings,
    } from '@data/db';
    import type { Injury, Localisation } from '@data/schema';
    import { downloadJson } from '@lib/download';
    import { loadVoices, speak } from '@lib/speech';
    import { SectionTitle } from '../ui';
    import InjuryEditor from './InjuryEditor.svelte';
    import VoiceSelector from './VoiceSelector.svelte';

    const TEST_SENTENCE = 'Appliquer un bandage sur la blessure';

    let voices: SpeechSynthesisVoice[] | null | undefined = $state();
    let voice = $state('');
    let injuries: Injury[] = $state([]);
    let localisations: Localisation[] = $state([]);
    let importError: string | undefined = $state();

    async function loadContent(): Promise<void> {
        [injuries, localisations] = await Promise.all([
            getMergedInjuries(),
            getMergedLocalisations(),
        ]);
    }

    $effect(() => {
        getSettings().then((settings) => (voice = settings.voice ?? ''));
        loadVoices().then((value) => (voices = value));
        loadContent();
        if (!('speechSynthesis' in window)) return;
        // Some browsers keep adding voices after the first load
        const refresh = (): void => {
            voices = speechSynthesis.getVoices();
        };
        speechSynthesis.addEventListener('voiceschanged', refresh);
        return () => speechSynthesis.removeEventListener('voiceschanged', refresh);
    });

    async function changeVoice(name: string): Promise<void> {
        voice = name;
        const settings = await getSettings();
        settings.voice = name || undefined;
        await saveSettings(settings);
    }

    async function exportData(): Promise<void> {
        const date = new Date().toISOString().slice(0, 10);
        downloadJson(`medic-app-backup-${date}.json`, await exportAll());
    }

    async function importData(file: File): Promise<void> {
        try {
            await importAll(await file.text());
            importError = undefined;
            await loadContent();
        } catch (error) {
            console.error('Import failed', error);
            importError = 'Import impossible : le fichier n’est pas une sauvegarde valide.';
        }
    }

    async function reset(): Promise<void> {
        if (!confirm('Réinitialiser toutes les personnalisations ?')) return;
        await resetCustom('customInjuries');
        await resetCustom('customLocalisations');
        await resetCustom('customPerks');
        await loadContent();
    }
</script>

<section class="mb-32 flex flex-col gap-12">
    <SectionTitle>Synthèse vocale</SectionTitle>
    {#if voices !== undefined}
        <VoiceSelector
            {voices}
            value={voice}
            onchange={changeVoice}
            ontest={() => speak(TEST_SENTENCE, voice)}
        />
    {/if}
</section>

<InjuryEditor
    {injuries}
    {localisations}
    onexport={exportData}
    onimport={importData}
    onreset={reset}
    error={importError}
/>
