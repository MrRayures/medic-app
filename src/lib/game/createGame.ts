import type { Game } from '@data/schema';

export interface NewGameInput {
    name: string;
    location: string;
    /** Average heal time in seconds, as typed by the user */
    healTime: number;
    death: boolean;
}

const DEFAULT_HEAL_TIME = 30;
const MIN_HEAL_TIME = 5;

export function normalizeHealTime(value: number): number {
    if (!Number.isFinite(value) || value <= 0) return DEFAULT_HEAL_TIME;
    return Math.max(MIN_HEAL_TIME, Math.round(value));
}

export function createGame(
    input: NewGameInput,
    now: Date = new Date(),
    id: string = crypto.randomUUID(),
): Game {
    return {
        id,
        name: input.name.trim(),
        date: now.toISOString(),
        location: input.location.trim(),
        settings: {
            death: input.death,
            healTime: normalizeHealTime(input.healTime),
            medicLevel: 1,
            medicXp: 0,
            medicPerks: [],
        },
        players: [],
    };
}
