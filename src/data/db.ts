import { openDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import type { Game, Player, AppSettings, Injury, Localisation, Perk, CustomStore } from './schema';
import { DEFAULT_INJURIES } from './defaults/injuries';
import { DEFAULT_LOCALISATIONS } from './defaults/localisations';
import { DEFAULT_PERKS } from './defaults/perks';

const DB_NAME = 'medic_app';
const DB_VERSION = 1;

const DEFAULT_SETTINGS: AppSettings = { death: false, healTime: 30 };

let dbInstance: IDBPDatabase | null = null;

export function closeDB(): void {
    if (dbInstance) {
        dbInstance.close();
        dbInstance = null;
    }
}

export async function initDB(): Promise<IDBPDatabase> {
    dbInstance = await openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
            if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
            if (!db.objectStoreNames.contains('games'))
                db.createObjectStore('games', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('customInjuries'))
                db.createObjectStore('customInjuries', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('customLocalisations'))
                db.createObjectStore('customLocalisations', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('customPerks'))
                db.createObjectStore('customPerks', { keyPath: 'id' });
        },
    });
    return dbInstance;
}

async function getDB(): Promise<IDBPDatabase> {
    if (!dbInstance) return initDB();
    return dbInstance;
}

// --- Current Game ---

export async function getCurrentGameId(): Promise<string | null> {
    const db = await getDB();
    return (await db.get('settings', 'currentGame')) ?? null;
}

export async function setCurrentGameId(id: string | null): Promise<void> {
    const db = await getDB();
    if (id === null) {
        await db.delete('settings', 'currentGame');
    } else {
        await db.put('settings', id, 'currentGame');
    }
}

/** The game currently being played, or undefined when none is selected or it was deleted */
export async function getCurrentGame(): Promise<Game | undefined> {
    const id = await getCurrentGameId();
    return id ? getGame(id) : undefined;
}

export async function getSettings(): Promise<AppSettings> {
    const db = await getDB();
    const settings = await db.get('settings', 'app');
    return settings ?? { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
    const db = await getDB();
    await db.put('settings', settings, 'app');
}

export async function getAllGames(): Promise<Game[]> {
    const db = await getDB();
    return db.getAll('games');
}

export async function getGame(id: string): Promise<Game | undefined> {
    const db = await getDB();
    return db.get('games', id);
}

export async function saveGame(game: Game): Promise<void> {
    const db = await getDB();
    await db.put('games', game);
}

export async function deleteGame(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('games', id);
}

export async function addPlayer(gameId: string, player: Player): Promise<void> {
    const db = await getDB();
    const game = await db.get('games', gameId);
    if (!game) return;
    game.players.push(player);
    await db.put('games', game);
}

export async function updatePlayer(
    gameId: string,
    playerId: string,
    data: Partial<Player>,
): Promise<void> {
    const db = await getDB();
    const game = await db.get('games', gameId);
    if (!game) return;
    const index = game.players.findIndex((p: Player) => p.id === playerId);
    if (index === -1) return;
    game.players[index] = { ...game.players[index], ...data };
    await db.put('games', game);
}

export async function getCustom<T>(store: CustomStore): Promise<T[]> {
    const db = await getDB();
    return db.getAll(store);
}

export async function saveCustom<T extends { id: string }>(
    store: CustomStore,
    item: T,
): Promise<void> {
    const db = await getDB();
    await db.put(store, item);
}

export async function deleteCustom(store: CustomStore, id: string): Promise<void> {
    const db = await getDB();
    await db.delete(store, id);
}

export async function resetCustom(store: CustomStore): Promise<void> {
    const db = await getDB();
    await db.clear(store);
}

function mergeWithCustom<T extends { id: string; deleted?: boolean }>(
    defaults: readonly T[],
    customs: T[],
): T[] {
    const merged = new Map<string, T>();
    for (const item of defaults) merged.set(item.id, { ...item });
    for (const item of customs) merged.set(item.id, item);
    return [...merged.values()].filter((item) => !item.deleted);
}

export async function getMergedInjuries(): Promise<Injury[]> {
    const customs = await getCustom<Injury>('customInjuries');
    return mergeWithCustom(DEFAULT_INJURIES, customs);
}

export async function getMergedLocalisations(): Promise<Localisation[]> {
    const customs = await getCustom<Localisation>('customLocalisations');
    return mergeWithCustom(DEFAULT_LOCALISATIONS, customs);
}

export async function getMergedPerks(): Promise<Perk[]> {
    const customs = await getCustom<Perk>('customPerks');
    return mergeWithCustom(DEFAULT_PERKS, customs);
}

export async function exportAll(): Promise<string> {
    const db = await getDB();
    return JSON.stringify({
        settings: await db.get('settings', 'app'),
        games: await db.getAll('games'),
        customInjuries: await db.getAll('customInjuries'),
        customLocalisations: await db.getAll('customLocalisations'),
        customPerks: await db.getAll('customPerks'),
    });
}

export async function importAll(json: string): Promise<void> {
    const data = JSON.parse(json) as {
        settings?: AppSettings;
        games?: Game[];
        customInjuries?: Injury[];
        customLocalisations?: Localisation[];
        customPerks?: Perk[];
    };
    const db = await getDB();
    if (data.settings) await db.put('settings', data.settings, 'app');
    if (data.games) for (const game of data.games) await db.put('games', game);
    if (data.customInjuries)
        for (const item of data.customInjuries) await db.put('customInjuries', item);
    if (data.customLocalisations)
        for (const item of data.customLocalisations) await db.put('customLocalisations', item);
    if (data.customPerks) for (const item of data.customPerks) await db.put('customPerks', item);
}
