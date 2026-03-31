import type { Perk } from '../schema';

export const DEFAULT_PERKS: readonly Perk[] = [
    {
        id: 'instant_heal',
        name: 'Soin instantané',
        unlockLevel: 3,
        rechargeTime: 10,
    },
] as const;
