<script lang="ts">
    import type { Player } from '@data/schema';
    import { formatTime } from '@lib/format';
    import { Card, Icon, SectionTitle } from '../ui';

    interface Props {
        players: Player[];
    }

    const { players }: Props = $props();

    // Most recent first; untreated patients are still in the treatment flow
    const treated = $derived(players.filter((p) => p.treated).reverse());
</script>

<section class="flex flex-col gap-12">
    <SectionTitle>Patients ({treated.length})</SectionTitle>
    {#if treated.length === 0}
        <p class="text-sm text-muted">Aucun patient pour le moment.</p>
    {:else}
        <ul class="flex flex-col gap-8">
            {#each treated as player (player.id)}
                <Card as="li" class="flex items-center gap-12">
                    <Icon name={player.dead ? 'dead' : 'win'} />
                    <div>
                        <span class="mr-8 font-semibold">#{player.id}</span>
                        <span class="text-xs text-muted">
                            {player.dead ? 'Décédé' : 'Soigné'} · {formatTime(player.date)}
                        </span>
                    </div>
                </Card>
            {/each}
        </ul>
    {/if}
</section>
