import { describe, it, expect } from 'vitest';
import { ImportError, parseBackup } from '@data/backup';
import type { Game } from '@data/schema';

const game: Game = {
    id: 'g1',
    name: 'Partie',
    date: '2026-12-07T09:00:00.000Z',
    location: '',
    settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
    players: [
        {
            id: '001',
            name: '',
            date: '2026-12-07T09:00:00.000Z',
            localisation: 'head',
            injury: 'fracture',
            protection: false,
            dead: false,
            treated: true,
        },
    ],
};

describe('parseBackup', () => {
    it('should accept a full backup', () => {
        const backup = {
            settings: { death: true, healTime: 45, voice: 'Hortense' },
            games: [game],
            customInjuries: [{ id: 'burns', name: 'Brûlure', death: false, steps: [] }],
            customLocalisations: [{ id: 'head', deleted: true }],
            customPerks: [],
        };
        expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
    });

    it('should accept an empty object', () => {
        expect(parseBackup('{}')).toEqual({});
    });

    it('should reject text that is not JSON', () => {
        expect(() => parseBackup('{not json')).toThrow(ImportError);
    });

    it('should reject JSON that is not an object', () => {
        expect(() => parseBackup('[]')).toThrow(ImportError);
        expect(() => parseBackup('null')).toThrow(ImportError);
    });

    it('should reject a game with a wrongly typed field', () => {
        const bad = { games: [{ ...game, players: [{ ...game.players[0], dead: 'no' }] }] };
        expect(() => parseBackup(JSON.stringify(bad))).toThrow('Invalid "games" section');
    });

    it('should reject settings with a non numeric heal time', () => {
        const bad = { settings: { death: false, healTime: '30' } };
        expect(() => parseBackup(JSON.stringify(bad))).toThrow('Invalid "settings" section');
    });

    it('should reject a custom injury without steps', () => {
        const bad = { customInjuries: [{ id: 'x', name: 'X', death: false }] };
        expect(() => parseBackup(JSON.stringify(bad))).toThrow(ImportError);
    });
});
