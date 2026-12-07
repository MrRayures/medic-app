<script lang="ts">
    import { Button, Dialog } from '../components/ui';

    let open = $state(false);
    let answer = $state('—');

    function choose(value: string): void {
        answer = value;
        open = false;
    }
</script>

<div class="flex items-center gap-16">
    <Button variant="primary" onclick={() => (open = true)}>Ouvrir le dialog</Button>
    <p class="text-sm text-muted">Réponse : {answer}</p>
</div>

<Dialog bind:open title="Protection balistique">
    <p>Le joueur dispose-t-il d'une protection balistique au niveau de la blessure ?</p>
    {#snippet actions()}
        <Button variant="primary" onclick={() => choose('Oui')}>Oui</Button>
        <Button onclick={() => choose('Non')}>Non</Button>
    {/snippet}
</Dialog>
