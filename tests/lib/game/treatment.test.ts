import { describe, it, expect } from 'vitest';
import type { Game, Injury, Localisation, Player } from '@data/schema';
import { currentPatient, diagnose, diagnosisDuration, stepDuration } from '@lib/game/treatment';

const injuries: Injury[] = [
    { id: 'bleeding', name: 'Hémorragie', death: false, steps: [] },
    { id: 'heart-failure', name: 'Arrêt cardiaque', death: true, steps: [] },
];
const torso: Localisation = {
    id: 'torso',
    name: 'Torse',
    injury: ['bleeding', 'heart-failure'],
    injuryProtection: ['bleeding'],
};

/** Returns the given values in turn, like successive Math.random() calls */
const sequence =
    (...values: number[]) =>
    (): number =>
        values.shift() ?? 0;

describe('diagnose', () => {
    it('should pick an injury of the zone from the random value', () => {
        expect(diagnose(torso, false, false, injuries, sequence(0.9))).toEqual({
            injury: injuries[1],
            dead: false,
        });
    });

    it('should use the protected list when the player wears protection', () => {
        expect(diagnose(torso, true, false, injuries, sequence(0.9))?.injury.id).toBe('bleeding');
    });

    it('should kill on a lethal injury when death is on and the roll is under 30%', () => {
        expect(diagnose(torso, false, true, injuries, sequence(0.9, 0.29))?.dead).toBe(true);
    });

    it('should not kill when the roll is 30% or more', () => {
        expect(diagnose(torso, false, true, injuries, sequence(0.9, 0.3))?.dead).toBe(false);
    });

    it('should never kill when death is off', () => {
        expect(diagnose(torso, false, false, injuries, sequence(0.9, 0))?.dead).toBe(false);
    });

    it('should return null when the drawn injury does not exist', () => {
        const zone = { ...torso, injury: ['gone'] };
        expect(diagnose(zone, false, false, injuries, sequence(0))).toBeNull();
    });

    it('should return null when the zone has no injury', () => {
        expect(diagnose({ ...torso, injury: [] }, false, false, injuries, sequence(0))).toBeNull();
    });
});

describe('durations', () => {
    it('should give the diagnosis a ninth of the heal time, 2 s minimum', () => {
        expect(diagnosisDuration(30)).toBe(3);
        expect(diagnosisDuration(90)).toBe(10);
        expect(diagnosisDuration(6)).toBe(2);
    });

    it('should share two thirds of the heal time between steps, 2 s minimum', () => {
        expect(stepDuration(30, 2)).toBe(10);
        expect(stepDuration(30, 3)).toBe(6);
        expect(stepDuration(6, 3)).toBe(2);
        expect(stepDuration(30, 0)).toBe(20);
    });
});

describe('currentPatient', () => {
    const player = (id: string, treated: boolean): Player => ({
        id,
        name: '',
        date: '',
        localisation: '',
        injury: '',
        protection: false,
        dead: false,
        treated,
    });
    const game = (players: Player[]): Game => ({
        id: 'g',
        name: '',
        date: '',
        location: '',
        settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
        players,
    });

    it('should return the patient being treated', () => {
        expect(currentPatient(game([player('001', true), player('002', false)]))?.id).toBe('002');
    });

    it('should return undefined when everyone is treated', () => {
        expect(currentPatient(game([player('001', true)]))).toBeUndefined();
    });
});
