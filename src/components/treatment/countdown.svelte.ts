const TICK_MS = 100;

/**
 * Reactive countdown started when the calling component mounts and stopped when it is
 * destroyed. `ratio` goes from 0 to 1; `onend` runs once when the time is up.
 */
export function countdown(getSeconds: () => number, onend: () => void): { readonly ratio: number } {
    let elapsed = $state(0);
    let total = $state(1);

    $effect(() => {
        const duration = getSeconds() * 1000;
        const start = performance.now();
        total = duration;
        elapsed = 0;
        const id = setInterval(() => {
            elapsed = Math.min(duration, performance.now() - start);
            if (elapsed >= duration) {
                clearInterval(id);
                onend();
            }
        }, TICK_MS);
        return () => clearInterval(id);
    });

    return {
        get ratio() {
            return total > 0 ? elapsed / total : 1;
        },
    };
}
