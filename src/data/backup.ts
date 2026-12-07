import type { AppSettings, Game, GameSettings, Injury, Localisation, Perk, Player } from './schema';

/** Shape of the JSON produced by `exportAll` */
export interface Backup {
    settings?: AppSettings;
    games?: Game[];
    customInjuries?: Injury[];
    customLocalisations?: Localisation[];
    customPerks?: Perk[];
}

/** An imported file that is not a valid backup; nothing has been written */
export class ImportError extends Error {
    override name = 'ImportError';
}

type Guard<T> = (value: unknown) => value is T;
type Fields = Record<string, unknown>;

const isRecord = (v: unknown): v is Fields =>
    typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isListOf =
    <T>(guard: Guard<T>) =>
    (v: unknown): v is T[] =>
        Array.isArray(v) && v.every(guard);
const isStringList = isListOf(isString);

/** Checks every listed field of a record with its guard */
function shape<T>(fields: Record<string, Guard<unknown>>): Guard<T> {
    return (v: unknown): v is T =>
        isRecord(v) && Object.entries(fields).every(([key, guard]) => guard(v[key]));
}

/** Custom stores may hold "deleted" markers for built-in items: `{ id, deleted: true }` */
const orDeleted = <T>(guard: Guard<T>): Guard<T> =>
    ((v: unknown) => (isRecord(v) && isString(v.id) && v.deleted === true) || guard(v)) as Guard<T>;

const isInjuryStep = shape({ id: isString, title: isString });
const isInjury = orDeleted<Injury>(
    shape({ id: isString, name: isString, death: isBoolean, steps: isListOf(isInjuryStep) }),
);
const isLocalisation = orDeleted<Localisation>(
    shape({ id: isString, name: isString, injury: isStringList, injuryProtection: isStringList }),
);
const isPerk = orDeleted<Perk>(
    shape({ id: isString, name: isString, unlockLevel: isNumber, rechargeTime: isNumber }),
);
const isGameSettings = shape<GameSettings>({
    death: isBoolean,
    healTime: isNumber,
    medicLevel: isNumber,
    medicXp: isNumber,
    medicPerks: isStringList,
});
const isPlayer = shape<Player>({
    id: isString,
    name: isString,
    date: isString,
    localisation: isString,
    injury: isString,
    protection: isBoolean,
    dead: isBoolean,
    treated: isBoolean,
});
const isGame = shape<Game>({
    id: isString,
    name: isString,
    date: isString,
    location: isString,
    settings: isGameSettings,
    players: isListOf(isPlayer),
});
const isAppSettings = shape<AppSettings>({
    death: isBoolean,
    healTime: isNumber,
    voice: (v) => v === undefined || isString(v),
});

const sections: Record<keyof Backup, Guard<unknown>> = {
    settings: isAppSettings,
    games: isListOf(isGame),
    customInjuries: isListOf(isInjury),
    customLocalisations: isListOf(isLocalisation),
    customPerks: isListOf(isPerk),
};

function parseJson(json: string): unknown {
    try {
        return JSON.parse(json);
    } catch (error) {
        throw new ImportError('The file is not JSON', { cause: error });
    }
}

/** Parses and validates a backup file; throws ImportError when anything is malformed */
export function parseBackup(json: string): Backup {
    const data = parseJson(json);
    if (!isRecord(data)) throw new ImportError('A backup must be a JSON object');
    for (const [key, guard] of Object.entries(sections)) {
        if (data[key] !== undefined && !guard(data[key])) {
            throw new ImportError(`Invalid "${key}" section`);
        }
    }
    return data as Backup;
}
