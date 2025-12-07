import { describe, it, expect } from 'vitest';
import { tableTools } from './index';

describe('Worker Tool Definitions', () => {
    it('should have filterTable tool with correct operators', () => {
        const tool = tableTools.find(t => t.name === 'filterTable');
        expect(tool).toBeDefined();

        const operatorProp = tool?.parameters.properties.operator;
        expect(operatorProp).toBeDefined();
        expect(operatorProp.enum).toContain('>');
        expect(operatorProp.enum).toContain('<');
        expect(operatorProp.enum).toContain('=');
        expect(operatorProp.enum).toContain('contains');
    });

    it('should have deleteRow tool requiring id', () => {
        const tool = tableTools.find(t => t.name === 'deleteRow');
        expect(tool).toBeDefined();
        expect(tool?.parameters.required).toContain('id');
    });

    it('should have addRow tool requiring all fields', () => {
        const tool = tableTools.find(t => t.name === 'addRow');
        expect(tool).toBeDefined();
        expect(tool?.parameters.required).toEqual(['item', 'amount', 'status']);
    });

    it('should have sortTable tool with correct direction enum', () => {
        const tool = tableTools.find(t => t.name === 'sortTable');
        expect(tool).toBeDefined();
        expect(tool?.parameters.properties.column).toBeDefined();

        const directionProp = tool?.parameters.properties.direction;
        expect(directionProp).toBeDefined();
        expect(directionProp.enum).toEqual(['asc', 'desc']);
        expect(tool?.parameters.required).toContain('column');
        expect(tool?.parameters.required).toContain('direction');
    });

    it('should have resetTable tool with no required properties', () => {
        const tool = tableTools.find(t => t.name === 'resetTable');
        expect(tool).toBeDefined();
        expect(tool?.parameters.properties).toEqual({});
    });
});
