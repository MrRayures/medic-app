import { describe, it, expect } from 'vitest';
import type { Injury, Localisation, Player } from '@data/schema';
import { computeStats } from '@lib/game/stats';

const injuries: Injury[] = [
    { id: 'fracture', name: 'Fracture', death: false, steps: [] },
    { id: 'bleeding', name: 'Hémorragie', death: true, steps: [] },
];
const localisations: Localisation[] = [
    { id: 'head', name: 'Tête', injury: [], injuryProtection: [] },
    { id: 'torso', name: 'Torse', injury: [], injuryProtection: [] },
];

const patient = (overrides: Partial<Player>): Player => ({
    id: '001',
    name: '',
    date: '2026-12-07T09:00:00.000Z',
    localisation: 'head',
    injury: 'fracture',
    protection: false,
    dead: false,
    treated: true,
    ...overrides,
});

describe('computeStats', () => {
    it('should return empty stats when there is no patient', () => {
        expect(computeStats([], injuries, localisations)).toEqual({
            total: 0,
            healed: 0,
            dead: 0,
            topLocalisation: 'Aucune',
            topInjury: 'Aucune',
            protectedPct: 0,
        });
    });

    it('should count treated patients only', () => {
        const stats = computeStats(
            [
                patient({
                    localisation: 'torso',
                    injury: 'bleeding',
                    dead: true,
                    protection: true,
                }),
                patient({ localisation: 'torso' }),
                patient({}),
                patient({ treated: false, localisation: 'head' }),
            ],
            injuries,
            localisations,
        );
        expect(stats).toEqual({
            total: 3,
            healed: 2,
            dead: 1,
            topLocalisation: 'Torse (2)',
            topInjury: 'Fracture (2)',
            protectedPct: 33,
        });
    });

    it('should show Aucune when the top id is unknown', () => {
        const stats = computeStats([patient({ injury: 'gone' })], injuries, localisations);
        expect(stats.topInjury).toBe('Aucune');
    });
});
