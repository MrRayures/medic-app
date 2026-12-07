import type { Game, Injury, Localisation, Player } from '@data/schema';

/** Chance that a lethal injury kills the player when death is enabled */
const DEATH_CHANCE = 0.3;
const MIN_DURATION = 2;

export interface Diagnosis {
    injury: Injury;
    dead: boolean;
}

/** Draws the injury of a hit zone; null when the zone has no known injury */
export function diagnose(
    zone: Localisation,
    protection: boolean,
    deathEnabled: boolean,
    injuries: readonly Injury[],
    random: () => number = Math.random,
): Diagnosis | null {
    const candidates = protection ? zone.injuryProtection : zone.injury;
    const id = candidates[Math.floor(random() * candidates.length)];
    const injury = injuries.find((i) => i.id === id);
    if (!injury) return null;
    const dead = deathEnabled && injury.death && random() < DEATH_CHANCE;
    return { injury, dead };
}

/** Diagnosis length in seconds: a third of the diagnosis phase (a third of heal time) */
export function diagnosisDuration(healTime: number): number {
    return Math.max(MIN_DURATION, Math.floor(healTime / 3 / 3));
}

/** Length of each treatment step in seconds: two thirds of heal time shared between steps */
export function stepDuration(healTime: number, stepCount: number): number {
    const treatTime = Math.floor((healTime * 2) / 3);
    return Math.max(MIN_DURATION, Math.floor(treatTime / Math.max(1, stepCount)));
}

/** The patient currently in the treatment flow, if any */
export function currentPatient(game: Game): Player | undefined {
    return game.players.find((p) => !p.treated);
}
