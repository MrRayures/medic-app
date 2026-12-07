<script lang="ts">
    import { DEFAULT_INJURIES } from '@data/defaults/injuries';
    import { DEFAULT_LOCALISATIONS } from '@data/defaults/localisations';
    import type { Game } from '@data/schema';
    import { createGame } from '@lib/game/createGame';
    import GameForm from '../components/game/GameForm.svelte';
    import GameList from '../components/game/GameList.svelte';
    import InjuryEditor from '../components/options/InjuryEditor.svelte';
    import VoiceSelector from '../components/options/VoiceSelector.svelte';
    import { SectionTitle } from '../components/ui';

    const mockVoice = (name: string, lang: string): SpeechSynthesisVoice => ({
        name,
        lang,
        voiceURI: name,
        default: false,
        localService: true,
    });

    const now = new Date('2026-12-07T09:30:00Z');
    const first = createGame(
        { name: 'Opération Aube', location: 'Fort de Brégançon', healTime: 30, death: true },
        now,
        'demo-1',
    );
    const second = createGame(
        { name: '<b>Nuit</b> d’entraînement', location: '', healTime: 45, death: false },
        now,
        'demo-2',
    );
    second.players = [
        {
            id: 'p1',
            name: 'Alpha',
            date: now.toISOString(),
            localisation: 'head',
            injury: 'fracture',
            protection: false,
            dead: false,
            treated: true,
        },
    ];

    let games: Game[] = $state([first, second]);
    const voices = [
        mockVoice('Hortense', 'fr-FR'),
        mockVoice('Julie', 'fr-FR'),
        mockVoice('Zira', 'en-US'),
    ];
    let voice = $state('');
    let lastAction = $state('—');

    const log = (action: string) => (): void => {
        lastAction = action;
    };
</script>

<p class="text-sm text-muted" aria-live="polite">Dernière action : {lastAction}</p>

<div class="flex flex-col gap-16">
    <SectionTitle>GameForm</SectionTitle>
    <GameForm
        defaults={{ healTime: 30, death: false }}
        onsubmit={(input) => (lastAction = `créer « ${input.name} »`)}
    />
</div>

<div class="flex flex-col gap-16">
    <SectionTitle>GameList (2 parties, supprimer jusqu'à l'état vide)</SectionTitle>
    <GameList
        {games}
        onload={(id) => (lastAction = `charger ${id}`)}
        ondelete={(id) => (games = games.filter((game) => game.id !== id))}
    />
</div>

<div class="flex flex-col gap-16">
    <SectionTitle>VoiceSelector (voix fictives / non supporté)</SectionTitle>
    <VoiceSelector
        {voices}
        value={voice}
        onchange={(name) => (voice = name)}
        ontest={log('tester la voix')}
    />
    <VoiceSelector voices={null} value="" onchange={log('change')} ontest={log('test')} />
</div>

<div class="flex flex-col gap-16">
    <SectionTitle>InjuryEditor (données par défaut, avec erreur)</SectionTitle>
    <InjuryEditor
        injuries={[...DEFAULT_INJURIES]}
        localisations={[...DEFAULT_LOCALISATIONS]}
        onexport={log('exporter')}
        onimport={(file) => (lastAction = `importer ${file.name}`)}
        onreset={log('réinitialiser')}
        error="Import impossible : le fichier n’est pas une sauvegarde valide."
    />
</div>
