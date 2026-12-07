<script lang="ts">
    import type { Game } from '@data/schema';
    import { formatDate } from '@lib/format';
    import { Button, Card, EmptyState } from '../ui';

    interface Props {
        games: Game[];
        onload: (id: string) => void;
        ondelete: (id: string) => void;
    }

    const { games, onload, ondelete }: Props = $props();
</script>

{#if games.length === 0}
    <EmptyState message="Aucune partie sauvegardée.">
        <Button href="/game/new">Créer une partie</Button>
    </EmptyState>
{:else}
    <ul class="flex flex-col gap-12">
        {#each games as game (game.id)}
            <Card as="li" class="flex items-center justify-between gap-16 px-20 py-16">
                <div class="min-w-0">
                    <h2 class="text-base font-semibold break-words">{game.name}</h2>
                    <p class="text-xs text-muted">
                        {formatDate(game.date)}{game.location ? ` à ${game.location}` : ''}
                    </p>
                    <p class="text-xs text-muted">
                        Patients : {game.players.length} · Mort : {game.settings.death
                            ? 'Oui'
                            : 'Non'}
                    </p>
                </div>
                <div class="flex shrink-0 gap-8">
                    <Button variant="primary" size="sm" onclick={() => onload(game.id)}>
                        Charger
                    </Button>
                    <Button variant="danger" size="sm" onclick={() => ondelete(game.id)}>
                        Supprimer
                    </Button>
                </div>
            </Card>
        {/each}
    </ul>
{/if}
