import { describe, it, expect } from 'vitest';
import { formatDate, formatTime } from '@lib/format';

describe('format', () => {
    it('should format a date as dd/mm/yyyy', () => {
        expect(formatDate('2026-12-07T10:05:00Z')).toBe('07/12/2026');
    });

    it('should format a time as HH:mm', () => {
        expect(formatTime('2026-12-07T10:05:00Z')).toBe('10:05');
    });
});
