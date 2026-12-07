import { describe, it, expect, beforeEach } from 'vitest';
import {
    initDB,
    closeDB,
    getSettings,
    saveSettings,
    getAllGames,
    getCurrentGame,
    setCurrentGameId,
    getGame,
    saveGame,
    deleteGame,
    addPlayer,
    updatePlayer,
    getMergedInjuries,
    saveCustom,
    resetCustom,
    exportAll,
    importAll,
} from '@data/db';
import { ImportError } from '@data/backup';
import type { Game, Player, AppSettings, Injury } from '@data/schema';

describe('db', () => {
    beforeEach(async () => {
        closeDB();
        const { deleteDB } = await import('idb');
        await deleteDB('medic_app');
        await initDB();
    });

    describe('settings', () => {
        it('should return default settings when none saved', async () => {
            const settings = await getSettings();
            expect(settings).toEqual({ death: false, healTime: 30 });
        });

        it('should save and retrieve settings', async () => {
            const settings: AppSettings = { death: true, healTime: 60 };
            await saveSettings(settings);
            const result = await getSettings();
            expect(result).toEqual(settings);
        });
    });

    describe('games', () => {
        const testGame: Game = {
            id: 'test-1',
            name: 'Test Game',
            date: '2025-10-21T13:00:00.000Z',
            location: 'Paris',
            settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
            players: [],
        };

        it('should return empty array when no games', async () => {
            const games = await getAllGames();
            expect(games).toEqual([]);
        });

        it('should save and retrieve a game', async () => {
            await saveGame(testGame);
            const result = await getGame('test-1');
            expect(result).toEqual(testGame);
        });

        it('should list all games', async () => {
            await saveGame(testGame);
            await saveGame({ ...testGame, id: 'test-2', name: 'Game 2' });
            const games = await getAllGames();
            expect(games).toHaveLength(2);
        });

        it('should delete a game', async () => {
            await saveGame(testGame);
            await deleteGame('test-1');
            const result = await getGame('test-1');
            expect(result).toBeUndefined();
        });
    });

    describe('current game', () => {
        const game: Game = {
            id: 'current-1',
            name: 'Current',
            date: '2026-12-07T09:00:00.000Z',
            location: '',
            settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
            players: [],
        };

        it('should return undefined when no game is selected', async () => {
            expect(await getCurrentGame()).toBeUndefined();
        });

        it('should return the selected game', async () => {
            await saveGame(game);
            await setCurrentGameId('current-1');
            expect(await getCurrentGame()).toEqual(game);
        });

        it('should return undefined when the selected game was deleted', async () => {
            await setCurrentGameId('missing');
            expect(await getCurrentGame()).toBeUndefined();
        });
    });

    describe('players', () => {
        const testGame: Game = {
            id: 'game-p',
            name: 'Player Test',
            date: '2025-10-21T13:00:00.000Z',
            location: '',
            settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
            players: [],
        };

        const testPlayer: Player = {
            id: '001',
            name: '',
            date: '2025-10-21T15:00:00.000Z',
            localisation: 'head',
            injury: 'bleeding',
            protection: false,
            dead: false,
            treated: false,
        };

        it('should add a player to a game', async () => {
            await saveGame(testGame);
            await addPlayer('game-p', testPlayer);
            const game = await getGame('game-p');
            expect(game?.players).toHaveLength(1);
            expect(game?.players[0].id).toBe('001');
        });

        it('should update a player', async () => {
            await saveGame({ ...testGame, players: [testPlayer] });
            await updatePlayer('game-p', '001', { treated: true, dead: false });
            const game = await getGame('game-p');
            expect(game?.players[0].treated).toBe(true);
        });
    });

    describe('merged data', () => {
        it('should return default injuries when no customs', async () => {
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(5);
            expect(injuries[0].id).toBe('bleeding');
        });

        it('should merge custom injury over default', async () => {
            const custom: Injury = {
                id: 'bleeding',
                name: 'Custom Bleeding',
                death: false,
                steps: [{ id: 'bandage', title: 'Custom step' }],
            };
            await saveCustom('customInjuries', custom);
            const injuries = await getMergedInjuries();
            const bleeding = injuries.find((i) => i.id === 'bleeding');
            expect(bleeding?.name).toBe('Custom Bleeding');
        });

        it('should filter deleted defaults', async () => {
            await saveCustom('customInjuries', { id: 'bleeding', deleted: true } as Injury);
            const injuries = await getMergedInjuries();
            expect(injuries.find((i) => i.id === 'bleeding')).toBeUndefined();
        });

        it('should add new custom injuries', async () => {
            const custom: Injury = {
                id: 'burns',
                name: 'Brulure',
                death: false,
                steps: [{ id: 'bandage', title: 'Appliquer un pansement' }],
            };
            await saveCustom('customInjuries', custom);
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(6);
        });

        it('should reset customs', async () => {
            await saveCustom('customInjuries', {
                id: 'burns',
                name: 'Brulure',
                death: false,
                steps: [],
            } as Injury);
            await resetCustom('customInjuries');
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(5);
        });
    });

    describe('export/import', () => {
        it('should write nothing when the file is malformed', async () => {
            const valid = {
                id: 'ok',
                name: 'Ok',
                date: '',
                location: '',
                players: [],
                settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
            };
            const json = JSON.stringify({ games: [valid, { id: 'broken' }] });
            await expect(importAll(json)).rejects.toThrow(ImportError);
            expect(await getAllGames()).toEqual([]);
        });

        it('should export and reimport all data', async () => {
            const game: Game = {
                id: 'exp-1',
                name: 'Export Test',
                date: '2025-10-21T13:00:00.000Z',
                location: '',
                settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
                players: [],
            };
            await saveGame(game);
            await saveSettings({ death: true, healTime: 60 });

            const json = await exportAll();

            closeDB();
            const { deleteDB } = await import('idb');
            await deleteDB('medic_app');
            await initDB();

            await importAll(json);

            const games = await getAllGames();
            expect(games).toHaveLength(1);
            expect(games[0].name).toBe('Export Test');

            const settings = await getSettings();
            expect(settings.death).toBe(true);
        });
    });
});
