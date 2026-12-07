import { navigate } from 'astro:transitions/client';

/**
 * Moves inside the treatment flow, replacing the history entry: the back button then
 * returns to the dashboard instead of replaying a diagnosis.
 */
export function replaceWith(path: string, params?: Record<string, string>): Promise<void> {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    return navigate(`${path}${query}`, { history: 'replace' });
}

export function leaveToDashboard(): Promise<void> {
    return replaceWith('/game/');
}

/** Query parameters of the current page (client only) */
export function pageParams(): URLSearchParams {
    return new URL(window.location.href).searchParams;
}
