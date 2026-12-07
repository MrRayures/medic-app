const dateFormat = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

/** ISO date → "dd/mm/yyyy" in the device time zone */
export function formatDate(iso: string): string {
    return dateFormat.format(new Date(iso));
}

/** ISO date → "HH:mm" in the device time zone */
export function formatTime(iso: string): string {
    return timeFormat.format(new Date(iso));
}
