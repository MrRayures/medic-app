export interface InjuryStep {
    id: string;
    title: string;
}

export interface Injury {
    id: string;
    name: string;
    death: boolean;
    steps: InjuryStep[];
    deleted?: boolean;
}

export interface Localisation {
    id: string;
    name: string;
    injury: string[];
    injuryProtection: string[];
    deleted?: boolean;
}

export interface Perk {
    id: string;
    name: string;
    unlockLevel: number;
    rechargeTime: number;
    deleted?: boolean;
}

export interface GameSettings {
    death: boolean;
    healTime: number;
    medicLevel: number;
    medicXp: number;
    medicPerks: string[];
}

export interface Player {
    id: string;
    name: string;
    date: string;
    localisation: string;
    injury: string;
    protection: boolean;
    dead: boolean;
    treated: boolean;
}

export interface Game {
    id: string;
    name: string;
    date: string;
    location: string;
    settings: GameSettings;
    players: Player[];
}

export interface AppSettings {
    death: boolean;
    healTime: number;
    voice?: string;
}

export type CustomStore = 'customInjuries' | 'customLocalisations' | 'customPerks';
