<script lang="ts">
    import { Button, Icon } from '../ui';

    interface Props {
        dead: boolean;
        injuryName?: string;
        onnewpatient: () => void;
    }

    const { dead, injuryName, onnewpatient }: Props = $props();
</script>

<div class="flex flex-col items-center gap-16 pt-48 text-center">
    <Icon name={dead ? 'dead' : 'win'} size={64} />
    <h1 class="text-xl font-bold">{dead ? 'Joueur décédé' : 'Joueur soigné !'}</h1>
    {#if injuryName}<p class="text-base text-secondary">{injuryName}</p>{/if}
    <p class="text-sm text-muted">
        {dead
            ? "Le joueur n'a pas survécu à ses blessures."
            : 'Le traitement a été effectué avec succès.'}
    </p>
    <div class="mt-24 flex w-full max-w-narrow flex-col gap-12">
        <Button variant="primary" onclick={onnewpatient}>Soigner un nouveau joueur</Button>
        <Button href="/game/">Retour au tableau de bord</Button>
    </div>
</div>
