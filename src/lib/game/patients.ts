import type { Game, Player } from '@data/schema';

/**
 * Starts treating a new patient: abandoned (untreated) patients are dropped,
 * then an untreated patient numbered after the treated ones is added.
 */
export function startPatient(game: Game, now: Date = new Date()): { game: Game; player: Player } {
    const players = game.players.filter((p) => p.treated);
    const player: Player = {
        id: String(players.length + 1).padStart(3, '0'),
        name: '',
        date: now.toISOString(),
        localisation: '',
        injury: '',
        protection: false,
        dead: false,
        treated: false,
    };
    return { game: { ...game, players: [...players, player] }, player };
}
