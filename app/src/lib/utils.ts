import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export const smartFilter = (row: any, columnId: string, filterValue: { value: string, operator: string }) => {
    const cellValue = row.getValue(columnId);
    const { value, operator } = filterValue;

    if (!value) return true;

    // Handle numbers
    if (typeof cellValue === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return true; // checking against string?

        switch (operator) {
            case '>': return cellValue > numValue;
            case '<': return cellValue < numValue;
            case '>=': return cellValue >= numValue;
            case '<=': return cellValue <= numValue;
            case '=': return cellValue === numValue;
            case '!=': return cellValue !== numValue;
            default: return cellValue === numValue;
        }
    }

    // Handle strings
    const strCellValue = String(cellValue).toLowerCase();
    const strValue = String(value).toLowerCase();

    switch (operator) {
        case 'contains': return strCellValue.includes(strValue);
        case '=': return strCellValue === strValue;
        case '!=': return strCellValue !== strValue;
        default: return strCellValue.includes(strValue);
    }
}
