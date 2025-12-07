import { ToolDefinition, ToolCall, Message } from './types';

export interface Env {
    OPENAI_API_KEY: string;
}

// Define the tools
export const tableTools: ToolDefinition[] = [
    {
        name: 'filterTable',
        description: 'Filter the table by a specific column and value with an optional operator',
        parameters: {
            type: 'object',
            properties: {
                column: { type: 'string', description: 'The column to filter by (e.g. "item", "amount", "status")' },
                value: { type: 'string', description: 'The value to filter for' },
                operator: {
                    type: 'string',
                    enum: ['contains', '=', '>', '<', '>=', '<='],
                    description: 'The operator to use for filtering. Default is "contains". Use > or < for numbers.'
                },
            },
            required: ['column', 'value'],
        },
    },
    {
        name: 'sortTable',
        description: 'Sort the table by a specific column',
        parameters: {
            type: 'object',
            properties: {
                column: { type: 'string', description: 'The column to sort by' },
                direction: { type: 'string', enum: ['asc', 'desc'], description: 'The direction to sort' },
            },
            required: ['column', 'direction'],
        },
    },
    {
        name: 'resetTable',
        description: 'Reset all filters and sorting',
        parameters: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'addRow',
        description: 'Add a new row to the table',
        parameters: {
            type: 'object',
            properties: {
                item: { type: 'string', description: 'Name of the item' },
                amount: { type: 'number', description: 'Amount/Value of the item' },
                status: { type: 'string', description: 'Status of the item' }
            },
            required: ['item', 'amount', 'status']
        }
    },
    {
        name: 'deleteRow',
        description: 'Delete a row by ID. Ask the user for the specific ID if not provided or clear.',
        parameters: {
            type: 'object',
            properties: {
                id: { type: 'string', description: 'The ID of the row to delete' }
            },
            required: ['id']
        }
    }
];

export default {
    async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        if (request.method !== 'POST') {
            return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
        }

        try {
            const { messages } = await request.json() as { messages: Message[] };

            // Call chat function
            const response = await chat({
                messages,
                tools: tableTools,
                env
            })

            // Combine headers
            const newHeaders = new Headers(response.headers);
            Object.entries(corsHeaders).forEach(([k, v]) => newHeaders.set(k, v));

            return new Response(response.body, {
                status: response.status,
                headers: newHeaders
            });

        } catch (e: any) {
            return new Response(e.message, { status: 500, headers: corsHeaders });
        }
    },
};

// --- CHAT IMPLEMENTATION ---

export async function chat(args: {
    messages: Message[];
    tools: ToolDefinition[];
    env: Env;
}): Promise<Response> {
    const { messages, tools, env } = args;

    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages,
            tools: tools.map(t => ({
                type: 'function',
                function: {
                    name: t.name,
                    description: t.description,
                    parameters: t.parameters
                }
            })),
            tool_choice: 'auto',
            stream: true,
        }),
    });

    if (!openAIResponse.ok) {
        const errorText = await openAIResponse.text();
        return new Response(errorText, { status: openAIResponse.status });
    }

    if (!openAIResponse.body) {
        return new Response('No body from OpenAI', { status: 500 });
    }

    const stream = new ReadableStream({
        start(controller) {
            const reader = openAIResponse.body!.getReader();
            const pump = (): void => {
                reader
                    .read()
                    .then(({ done, value }) => {
                        if (done) {
                            controller.close();
                            return;
                        }
                        controller.enqueue(value);
                        pump();
                    })
                    .catch((err) => controller.error(err));
            };
            pump();
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
        },
    });
}
