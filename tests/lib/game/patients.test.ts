import { describe, it, expect } from 'vitest';
import type { Game, Player } from '@data/schema';
import { startPatient } from '@lib/game/patients';

const player = (id: string, treated: boolean): Player => ({
    id,
    name: '',
    date: '2026-12-07T09:00:00.000Z',
    localisation: 'head',
    injury: 'fracture',
    protection: false,
    dead: false,
    treated,
});

const game = (players: Player[]): Game => ({
    id: 'g1',
    name: 'Test',
    date: '2026-12-07T09:00:00.000Z',
    location: '',
    settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
    players,
});

describe('startPatient', () => {
    const now = new Date('2026-12-07T10:00:00.000Z');

    it('should add an untreated patient numbered 001 to an empty game', () => {
        const result = startPatient(game([]), now);
        expect(result.player).toEqual({
            id: '001',
            name: '',
            date: '2026-12-07T10:00:00.000Z',
            localisation: '',
            injury: '',
            protection: false,
            dead: false,
            treated: false,
        });
        expect(result.game.players).toEqual([result.player]);
    });

    it('should drop abandoned patients and number the next one without gap', () => {
        const result = startPatient(game([player('001', true), player('002', false)]), now);
        expect(result.game.players.map((p) => p.id)).toEqual(['001', '002']);
        expect(result.game.players[1]?.treated).toBe(false);
    });

    it('should not mutate the given game', () => {
        const original = game([player('001', false)]);
        startPatient(original, now);
        expect(original.players).toHaveLength(1);
        expect(original.players[0]?.treated).toBe(false);
    });
});
