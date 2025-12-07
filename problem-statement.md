# Quill take home project

# Tool Calling Tanstack Table

Make a table with a tool calling system using an AI model of your choice. For infrastructure, use a cloudflare worker. Below is the tool calling chat backend starter code - no need to use openai (it hallucinates quite a lot so not necessarily recommended)

```jsx
// AI sdk standard message format compatible with most LLMs
export interface MessageContent {
  type: 'text' | 'image' | 'input_text' | 'input_file';
  text?: string;
  data?: any;
  mimeType?: string;
}

export interface Message {
  id?: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | MessageContent[];

  // when role === "assistant" and it’s doing tool calls:
  tool_calls?: ToolCall[];

  // when role === "tool":
  tool_call_id?: string;

  // for tool call messages, not important for this project
  name?: string;
  createdAt?: Date;
}

export interface ToolCall {
  id: string; // e.g. "call_abc123"
  type: 'function';
  function: {
    name: string;      // tool name, e.g. "getWeather"
    arguments: string; // JSON string from the model: "{\"city\":\"SF\"}"
  };
}

// this is just a description of a typescript function for the AI
export interface ToolDefinition {
  name: string; // name of the tool function
  description?: string;
  parameters: Object; // full schema of the params of the function
  returnType?: any;
  isAsync?: boolean;
}

export async function chat(args: {
  messages: Message[];
  tools: ToolDefinition[];
  env: Env;
}): Promise<Response> {
  const { messages, tools, env } = args;

  // Call OpenAI with streaming enabled
  const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini', // or gpt-4.1, etc.
      messages,
      tools,
      tool_choice: 'auto',
      stream: true,
    }),
  });

  if (!openAIResponse.body) {
    return new Response('No body from OpenAI', { status: 500 });
  }

  // Proxy the OpenAI stream back to the client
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
```

Use tanstack for the table functionality. Example:

```tsx
import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";

export default function App() {
  const [sorting, setSorting] = React.useState([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="p-8">
      <table className="min-w-full border border-gray-300">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="bg-gray-100">
              {hg.headers.map((header) => (
                <th
                  key={header.id}
                  className="border px-4 py-2 cursor-pointer select-none"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                  {{
                    asc: " ↑",
                    desc: " ↓",
                  }[header.column.getIsSorted() as string] ?? null}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-t">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="border px-4 py-2">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex items-center gap-4 mt-4">
        <button
          className="px-3 py-1 border rounded"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Prev
        </button>
        <button
          className="px-3 py-1 border rounded"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </span>
      </div>
    </div>
  );
}

```

## Product description

There should be a table and a chat UI next to it. The user can tell the chat to do actions and these actions will be called with the proper params. Example “get all items with amount greater than 10”. This will properly call the tanstack filter function with the correct params to filter amount > 10.

## Evaluation criteria

1. Be able to explain your decision making in the build out process
2. Accuracy - there should be as little hallucination as possible
3. Streaming - the chat should stream back to the frontend
4. Table functionality - filtering, sorting, adding/removing rows should be supported
5. Ability to quickly integrate and understand the docs of open source packages
6. Bonus points for making the frontend/UX smooth

### Next steps

Share via github to shawnmagee1. Upon successful completion of the project, the next step is a paid contract trial (inspired by companies like Notion, Linear, and Cursor)