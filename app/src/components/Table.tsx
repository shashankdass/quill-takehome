import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    useReactTable,
    type SortingState,
    type ColumnDef,
    type ColumnFiltersState
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { Item } from "../types";
import { cn, smartFilter } from "../lib/utils";

interface TableProps {
    data: Item[];
    columnFilters: ColumnFiltersState;
    setColumnFilters: React.Dispatch<React.SetStateAction<ColumnFiltersState>>;
    sorting: SortingState;
    setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
}

export function Table({ data, columnFilters, setColumnFilters, sorting, setSorting }: TableProps) {

    const columns: ColumnDef<Item>[] = [
        {
            accessorKey: "item",
            filterFn: 'smartFilter' as any,
            header: ({ column }) => {
                return (
                    <button
                        className="flex items-center gap-1 hover:text-primary transition-colors font-medium"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Item
                        <ArrowUpDown className="h-3 w-3" />
                    </button>
                )
            },
        },
        {
            accessorKey: "amount",
            filterFn: 'smartFilter' as any,
            header: ({ column }) => {
                return (
                    <div className="flex justify-end w-full">
                        <button
                            className="flex items-center gap-1 hover:text-primary transition-colors font-medium"
                            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        >
                            Amount
                            <ArrowUpDown className="h-3 w-3" />
                        </button>
                    </div>
                )
            },
            cell: ({ row }) => {
                const amount = parseFloat(row.getValue("amount"))
                const formatted = new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                }).format(amount)
                return <div className="text-right font-medium">{formatted}</div>
            },
        },
        {
            accessorKey: "status",
            filterFn: 'smartFilter' as any,
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                return (
                    <div className={cn(
                        "capitalize px-2 py-1 rounded-full text-xs w-fit font-medium",
                        status === "completed" && "bg-green-100 text-green-700",
                        status === "processing" && "bg-yellow-100 text-yellow-700",
                        status === "failed" && "bg-red-100 text-red-700",
                        status === "pending" && "bg-blue-100 text-blue-700",
                    )}>
                        {status}
                    </div>
                )
            }
        },
        {
            accessorKey: "date",
            filterFn: 'smartFilter' as any,
            header: "Date",
            cell: ({ row }) => {
                return <div className="text-muted-foreground text-sm">{row.getValue("date")}</div>
            }
        },
    ]

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        filterFns: {
            smartFilter: smartFilter
        },
        state: {
            sorting,
            columnFilters,
        },
    })

    return (
        <div className="space-y-4">
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <th
                                                key={header.id}
                                                className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0"
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </th>
                                        )
                                    })}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        data-state={row.getIsSelected() && "selected"}
                                        className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={columns.length} className="h-24 text-center">
                                        No results.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <div className="flex items-center justify-end space-x-2 py-4">
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous</span>
                </button>
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Next</span>
                </button>
            </div>
        </div>
    )
}
