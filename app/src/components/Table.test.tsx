import { render, screen } from '@testing-library/react';
import { Table } from './Table';
import { describe, it, expect, vi } from 'vitest';
import type { Item } from '../types';

describe('Table Component', () => {
    const mockData: Item[] = [
        { id: '1', item: 'Test Item', amount: 100, status: 'completed', date: '2023-01-01' },
    ];
    const mockSetColumnFilters = vi.fn();
    const mockSetSorting = vi.fn();

    it('renders table headers', () => {
        render(
            <Table
                data={mockData}
                columnFilters={[]}
                setColumnFilters={mockSetColumnFilters}
                sorting={[]}
                setSorting={mockSetSorting}
            />
        );
        expect(screen.getByText('Item')).toBeInTheDocument();
        expect(screen.getByText('Amount')).toBeInTheDocument();
        expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('renders data correctly', () => {
        render(
            <Table
                data={mockData}
                columnFilters={[]}
                setColumnFilters={mockSetColumnFilters}
                sorting={[]}
                setSorting={mockSetSorting}
            />
        );
        expect(screen.getByText('Test Item')).toBeInTheDocument();
        expect(screen.getByText('$100.00')).toBeInTheDocument();
        expect(screen.getByText('completed')).toBeInTheDocument();
    });
});
