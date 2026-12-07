import type { Localisation } from '../schema';

export const DEFAULT_LOCALISATIONS: readonly Localisation[] = [
    {
        id: 'head',
        name: 'Tête',
        injury: ['bleeding', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'left_arm',
        name: 'Bras gauche',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'right_arm',
        name: 'Bras droit',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'thorax',
        name: 'Thorax',
        injury: ['bleeding', 'fracture', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'pelvis',
        name: 'Pelvis',
        injury: ['bleeding', 'fracture', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'left_leg',
        name: 'Jambe gauche',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'right_leg',
        name: 'Jambe droite',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
] as const;
