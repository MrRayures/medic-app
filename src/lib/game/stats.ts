import type { Injury, Localisation, Player } from '@data/schema';

export interface GameStats {
    total: number;
    healed: number;
    dead: number;
    /** "Name (count)" of the most hit zone, or "Aucune" */
    topLocalisation: string;
    /** "Name (count)" of the most frequent injury, or "Aucune" */
    topInjury: string;
    /** Rounded percentage of patients wearing ballistic protection */
    protectedPct: number;
}

const NONE = 'Aucune';

function topLabel(ids: string[], items: readonly { id: string; name: string }[]): string {
    const counts = new Map<string, number>();
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    let top: [string, number] | undefined;
    for (const entry of counts) if (!top || entry[1] > top[1]) top = entry;
    const item = top && items.find((i) => i.id === top[0]);
    return item && top ? `${item.name} (${top[1]})` : NONE;
}

export function computeStats(
    players: readonly Player[],
    injuries: readonly Injury[],
    localisations: readonly Localisation[],
): GameStats {
    const treated = players.filter((p) => p.treated);
    const total = treated.length;
    const dead = treated.filter((p) => p.dead).length;
    const protectedCount = treated.filter((p) => p.protection).length;
    return {
        total,
        healed: total - dead,
        dead,
        topLocalisation: topLabel(
            treated.map((p) => p.localisation),
            localisations,
        ),
        topInjury: topLabel(
            treated.map((p) => p.injury),
            injuries,
        ),
        protectedPct: total > 0 ? Math.round((protectedCount / total) * 100) : 0,
    };
}
