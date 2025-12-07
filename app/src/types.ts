export type Item = {
    id: string;
    item: string;
    amount: number;
    status: string;
    date: string;
}

export type ToolCall = {
    name: string;
    arguments: any;
}

export interface Message {
    role: 'user' | 'assistant';
    content: string;
    tool_calls?: {
        id: string;
        type: 'function';
        function: {
            name: string;
            arguments: string;
        };
        index?: number;
    }[];
}
