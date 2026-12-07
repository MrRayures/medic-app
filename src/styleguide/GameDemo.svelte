<script lang="ts">
    import { DEFAULT_INJURIES } from '@data/defaults/injuries';
    import { DEFAULT_LOCALISATIONS } from '@data/defaults/localisations';
    import type { Player } from '@data/schema';
    import { createGame } from '@lib/game/createGame';
    import { computeStats } from '@lib/game/stats';
    import GameOptionsForm from '../components/game/GameOptionsForm.svelte';
    import NoGame from '../components/game/NoGame.svelte';
    import PatientList from '../components/game/PatientList.svelte';
    import StatsList from '../components/game/StatsList.svelte';
    import { SectionTitle } from '../components/ui';

    const patient = (id: string, overrides: Partial<Player>): Player => ({
        id,
        name: '',
        date: '2026-12-07T09:30:00Z',
        localisation: 'head',
        injury: 'fracture',
        protection: false,
        dead: false,
        treated: true,
        ...overrides,
    });

    const players = [
        patient('001', {}),
        patient('002', { dead: true, injury: 'heavy-bleeding', protection: true }),
        patient('003', { date: '2026-12-07T10:05:00Z' }),
        patient('004', { treated: false }),
    ];
    const game = createGame(
        { name: 'Opération Aube', location: 'Fort', healTime: 30, death: true },
        new Date('2026-12-07T09:00:00Z'),
        'demo-game',
    );
    const stats = computeStats(players, DEFAULT_INJURIES, DEFAULT_LOCALISATIONS);
    let lastAction = $state('—');
</script>

<p class="text-sm text-muted" aria-live="polite">Dernière action : {lastAction}</p>

<PatientList {players} />
<PatientList players={[]} />

<div class="flex flex-col gap-16">
    <SectionTitle>StatsList (avec patients / sans patient)</SectionTitle>
    <StatsList {stats} />
    <StatsList stats={computeStats([], DEFAULT_INJURIES, DEFAULT_LOCALISATIONS)} />
</div>

<div class="flex flex-col gap-16">
    <SectionTitle>GameOptionsForm</SectionTitle>
    <GameOptionsForm {game} onsubmit={(input) => (lastAction = `sauvegarder « ${input.name} »`)} />
</div>

<div class="flex flex-col gap-16">
    <SectionTitle>NoGame</SectionTitle>
    <NoGame />
</div>
