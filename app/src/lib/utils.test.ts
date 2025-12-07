import { describe, it, expect } from 'vitest';
import { smartFilter } from './utils';

describe('smartFilter', () => {
    const mockRow = (val: any) => ({
        getValue: () => val
    });

    it('handles numeric > operator', () => {
        expect(smartFilter(mockRow(500), 'amount', { value: '400', operator: '>' })).toBe(true);
        expect(smartFilter(mockRow(300), 'amount', { value: '400', operator: '>' })).toBe(false);
    });

    it('handles numeric < operator', () => {
        expect(smartFilter(mockRow(300), 'amount', { value: '400', operator: '<' })).toBe(true);
        expect(smartFilter(mockRow(500), 'amount', { value: '400', operator: '<' })).toBe(false);
    });

    it('handles numeric = operator', () => {
        expect(smartFilter(mockRow(500), 'amount', { value: '500', operator: '=' })).toBe(true);
        expect(smartFilter(mockRow(500), 'amount', { value: '400', operator: '=' })).toBe(false);
    });

    it('handles numeric >= operator', () => {
        expect(smartFilter(mockRow(500), 'amount', { value: '500', operator: '>=' })).toBe(true);
        expect(smartFilter(mockRow(499), 'amount', { value: '500', operator: '>=' })).toBe(false);
    });

    it('handles string contains', () => {
        expect(smartFilter(mockRow('iPad Air'), 'item', { value: 'ipad', operator: 'contains' })).toBe(true);
        expect(smartFilter(mockRow('MacBook'), 'item', { value: 'ipad', operator: 'contains' })).toBe(false);
    });

    it('handles exact string match', () => {
        expect(smartFilter(mockRow('confirmed'), 'status', { value: 'confirmed', operator: '=' })).toBe(true);
        expect(smartFilter(mockRow('confirmed'), 'status', { value: 'pending', operator: '=' })).toBe(false);
    });
});
