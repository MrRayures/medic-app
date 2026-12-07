import { describe, it, expect } from 'vitest';
import { createGame } from '@lib/game/createGame';
import type { NewGameInput } from '@lib/game/createGame';

const input: NewGameInput = { name: '  Opé nuit ', location: ' Bois ', healTime: 30, death: true };
const now = new Date('2026-12-07T10:05:00Z');

describe('createGame', () => {
    it('should trim name and location', () => {
        const game = createGame(input, now, 'id-1');
        expect(game.name).toBe('Opé nuit');
        expect(game.location).toBe('Bois');
    });

    it('should use the injected id and date', () => {
        const game = createGame(input, now, 'id-1');
        expect(game.id).toBe('id-1');
        expect(game.date).toBe('2026-12-07T10:05:00.000Z');
    });

    it('should start with default medic settings and no players', () => {
        const game = createGame(input, now, 'id-1');
        expect(game.settings).toEqual({
            death: true,
            healTime: 30,
            medicLevel: 1,
            medicXp: 0,
            medicPerks: [],
        });
        expect(game.players).toEqual([]);
    });

    it.each([Number.NaN, 0, -10])('should fall back to 30s when heal time is %s', (healTime) => {
        expect(createGame({ ...input, healTime }, now, 'id').settings.healTime).toBe(30);
    });

    it('should raise heal time below 5s to 5s', () => {
        expect(createGame({ ...input, healTime: 3 }, now, 'id').settings.healTime).toBe(5);
    });

    it('should round heal time to whole seconds', () => {
        expect(createGame({ ...input, healTime: 45.6 }, now, 'id').settings.healTime).toBe(46);
    });

    it('should generate an id when none is given', () => {
        expect(createGame(input).id).toMatch(/^[0-9a-f-]{36}$/);
    });
});
