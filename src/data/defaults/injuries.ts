import type { Injury } from '../schema';

export const DEFAULT_INJURIES: readonly Injury[] = [
    {
        id: 'bleeding',
        name: 'Hémorragie légère',
        death: false,
        steps: [{ id: 'bandage', title: 'Appliquer un bandage sur la blessure' }],
    },
    {
        id: 'dislocation',
        name: 'Luxation',
        death: false,
        steps: [
            { id: 'bandage', title: 'Stabiliser la luxation avec un bandage' },
            { id: 'adrenaline', title: "Injecter l'adrénaline au joueur" },
        ],
    },
    {
        id: 'fracture',
        name: 'Fracture',
        death: false,
        steps: [
            { id: 'bandage', title: 'Stabiliser la fracture avec un bandage' },
            { id: 'adrenaline', title: "Injecter l'adrénaline au joueur" },
            { id: 'splint', title: 'Poser une attelle sur la fracture' },
        ],
    },
    {
        id: 'heart-failure',
        name: 'Arrêt cardiaque',
        death: true,
        steps: [
            { id: 'morphine', title: 'Injecter la morphine au joueur' },
            {
                id: 'defibrilator',
                title: 'Effectuer un massage cardiaque et/ou utiliser le défibrillateur',
            },
        ],
    },
    {
        id: 'heavy-bleeding',
        name: 'Hémorragie massive',
        death: true,
        steps: [
            { id: 'splint', title: 'Appliquer un garrot sur la blessure' },
            { id: 'morphine', title: 'Injecter la morphine au joueur' },
            { id: 'bandage', title: 'Appliquer un bandage sur la blessure' },
        ],
    },
] as const;
