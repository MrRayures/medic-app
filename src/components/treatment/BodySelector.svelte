<script lang="ts">
    import type { Localisation } from '@data/schema';
    import bodyHorizontal from '../../assets/images/body-horizontal.svg?url';
    import bodyVertical from '../../assets/images/body-vertical.svg?url';
    import { Button, Dialog } from '../ui';

    interface Props {
        localisations: Localisation[];
        onselect: (zone: string, protection: boolean) => void;
    }

    const { localisations, onselect }: Props = $props();

    let zone = $state('');
    let open = $state(false);

    function pick(id: string): void {
        zone = id;
        open = true;
    }

    function answer(protection: boolean): void {
        open = false;
        onselect(zone, protection);
    }
</script>

<div class="relative flex min-h-[50vh] items-center">
    <ul class="relative z-above grid w-full grid-cols-3 gap-8">
        {#each localisations as localisation (localisation.id)}
            <li>
                <button
                    type="button"
                    class="flex min-h-64 w-full items-center justify-center rounded-md border border-surface bg-bg/60 p-12 text-center text-xs font-medium text-primary transition-colors duration-150 hover:border-secondary hover:bg-surface focus-visible:border-secondary focus-visible:bg-surface"
                    onclick={() => pick(localisation.id)}
                >
                    {localisation.name}
                </button>
            </li>
        {/each}
    </ul>
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15">
        <img
            class="max-h-full w-auto landscape:hidden"
            src={bodyVertical}
            alt=""
            width="240"
            height="570"
        />
        <img
            class="hidden max-w-full landscape:block"
            src={bodyHorizontal}
            alt=""
            width="570"
            height="240"
        />
    </div>
</div>

<Dialog bind:open title="Protection balistique">
    <p>Le joueur dispose-t-il d'une protection balistique au niveau de la blessure ?</p>
    {#snippet actions()}
        <Button variant="primary" onclick={() => answer(true)}>Oui</Button>
        <Button onclick={() => answer(false)}>Non</Button>
    {/snippet}
</Dialog>
