<script lang="ts">
    import type { InjuryStep } from '@data/schema';
    import { Button, Icon } from '../ui';
    import { iconNames } from '../ui/Icon.svelte';
    import CountdownTimer from './CountdownTimer.svelte';

    interface Props {
        steps: InjuryStep[];
        /** Seconds before each step can be validated */
        stepDuration: number;
        /** Called when a step is shown, e.g. to read it aloud */
        onstep: (step: InjuryStep) => void;
        oncomplete: () => void;
    }

    const { steps, stepDuration, onstep, oncomplete }: Props = $props();

    let index = $state(0);
    let ready = $state(false);
    const step = $derived(steps[index]);
    const isLast = $derived(index >= steps.length - 1);

    $effect(() => {
        if (step) onstep(step);
        else oncomplete();
    });

    function next(): void {
        ready = false;
        if (isLast) oncomplete();
        else index++;
    }

    function stateClass(i: number): string {
        if (i < index) return 'border-success opacity-70';
        if (i === index) return 'border-secondary';
        return 'border-surface opacity-40';
    }
</script>

{#if step}
    <div class="flex flex-col gap-24">
        <ol class="flex justify-center gap-12" aria-label="Étapes du soin">
            {#each steps as item, i (i)}
                <li
                    class={[
                        'flex size-40 items-center justify-center rounded-full border-2 transition duration-150',
                        stateClass(i),
                    ]}
                    aria-current={i === index ? 'step' : undefined}
                >
                    {#if iconNames.includes(item.id)}<Icon name={item.id} />{/if}
                    <span class="sr-only">{item.title}</span>
                </li>
            {/each}
        </ol>

        <div class="flex flex-col gap-16">
            <h2 class="text-sm text-muted">Étape {index + 1}/{steps.length}</h2>
            <p class="text-lg font-semibold" aria-live="polite">{step.title}</p>
            {#key index}
                <CountdownTimer duration={stepDuration} onend={() => (ready = true)} />
            {/key}
            <Button variant="primary" class="mt-16" disabled={!ready} onclick={next}>
                {isLast ? 'Terminer' : 'Étape suivante'}
            </Button>
        </div>
    </div>
{/if}
