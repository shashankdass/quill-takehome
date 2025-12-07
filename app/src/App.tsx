import { useState } from 'react';
import { Table } from './components/Table';
import { Chat } from './components/Chat';
import type { Item, Message, ToolCall } from './types';
import type { ColumnFiltersState, SortingState } from '@tanstack/react-table';
import { Sparkles } from 'lucide-react';

const INITIAL_DATA: Item[] = [
  { id: '1', item: 'MacBook Pro 16"', amount: 2499, status: 'completed', date: '2023-12-01' },
  { id: '2', item: 'iPad Air', amount: 599, status: 'processing', date: '2023-12-02' },
  { id: '3', item: 'Magic Keyboard', amount: 149, status: 'pending', date: '2023-12-03' },
  { id: '4', item: 'LG monitor 4k', amount: 450, status: 'completed', date: '2023-12-05' },
  { id: '5', item: 'iPhone 15 Pro', amount: 999, status: 'completed', date: '2023-12-06' },
  { id: '6', item: 'AirPods Max', amount: 549, status: 'failed', date: '2023-12-04' },
  { id: '7', item: 'Samsung Odyssey', amount: 1200, status: 'processing', date: '2023-12-07' },
  { id: '8', item: 'ErgoChair Pro', amount: 350, status: 'completed', date: '2023-11-28' },
];

function App() {
  const [data, setData] = useState<Item[]>(INITIAL_DATA);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I can help you filter, sort, or edit the table. Try saying 'Show me items over $500' or 'Sort by amount'." }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // Apply tools based on AI response
  const handleToolCall = (tool: ToolCall) => {
    switch (tool.name) {
      case 'filterTable':
        const { column, value, operator } = tool.arguments;
        // Pass operator and value together. If no operator, default to contains/equals via table logic
        setColumnFilters([{ id: column, value: { value, operator: operator || 'contains' } }]);
        return `Filtered table by ${column} ${operator || 'contains'} ${value}`;

      case 'sortTable':
        const { column: sortCol, direction } = tool.arguments;
        setSorting([{ id: sortCol, desc: direction === 'desc' }]);
        return `Sorted table by ${sortCol} ${direction}`;

      case 'resetTable':
        setColumnFilters([]);
        setSorting([]);
        return "Reset table filters and sorting";

      case 'addRow':
        const newItem = {
          id: Math.random().toString(36).substr(2, 9),
          date: new Date().toISOString().split('T')[0],
          ...tool.arguments
        } as Item;
        setData(prev => [...prev, newItem]);
        return `Added new row: ${newItem.item}`;

      case 'deleteRow':
        const { id } = tool.arguments;
        setData(prev => prev.filter(row => row.id !== id));
        return `Deleted row with ID: ${id}`;

      default:
        console.warn('Unknown tool:', tool.name);
        return "Unknown action performed.";
    }
  };

  const sendMessage = async (content: string) => {
    const newMessages = [...messages, { role: 'user', content } as Message];
    setMessages(newMessages);
    setIsLoading(true);

    // Create a system message with the current table data key fields (id, item, amount, status)
    // This provides context for the AI to perform actions like deleting by ID based on item name.
    const systemMessage = {
      role: 'system',
      content: `You are a helpful data assistant. You have access to the following table data:
${JSON.stringify(data.map(({ id, item, amount, status }) => ({ id, item, amount, status })), null, 2)}

When asked to delete or modify a row, find the row ID that best matches the user's description.
- If exactly one row matches partially or fully (e.g. user says "iPad" and there is only "iPad Air"), call the tool immediately with that ID.
- Only ask for clarification if there are multiple rows that equally match the description.
- If no rows match, inform the user.`
    };

    try {
      const response = await fetch('http://localhost:8787/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [systemMessage, ...newMessages] }),
      });

      if (!response.body) throw new Error('No body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = { role: 'assistant', content: '' } as Message;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep the last partial line

        for (const line of lines) {
          if (line.trim() === '') continue;
          if (line.trim() === 'data: [DONE]') continue;
          if (!line.startsWith('data: ')) continue;

          try {
            const jsonStr = line.replace('data: ', '');
            const json = JSON.parse(jsonStr);
            const delta = json.choices[0].delta;

            // Handle content
            if (delta.content) {
              assistantMessage.content += delta.content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last.role === 'assistant') {
                  return [...prev.slice(0, -1), { ...last, content: assistantMessage.content }];
                }
                return [...prev, assistantMessage];
              });
            }

            // Handle tool calls
            if (delta.tool_calls) {
              if (!assistantMessage.tool_calls) assistantMessage.tool_calls = [];

              const tcChunk = delta.tool_calls[0];
              const index = tcChunk.index;

              if (!assistantMessage.tool_calls[index]) {
                assistantMessage.tool_calls[index] = {
                  function: { name: "", arguments: "" },
                  id: "",
                  type: "function"
                }
              }

              if (tcChunk.id) assistantMessage.tool_calls[index].id += tcChunk.id;
              if (tcChunk.function?.name) assistantMessage.tool_calls[index].function.name += tcChunk.function.name;
              if (tcChunk.function?.arguments) assistantMessage.tool_calls[index].function.arguments += tcChunk.function.arguments;
            }

          } catch (e) {
            console.error('Error parsing stream chunk', e);
          }
        }
      }

      // After stream is done, execute any tool calls
      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        for (const tc of assistantMessage.tool_calls) {
          try {
            const args = JSON.parse(tc.function.arguments);
            const resultMsg = handleToolCall({ name: tc.function.name, arguments: args });

            // Optionally append a system message about the action
            // assistantMessage.content += `\n\n[Action: ${resultMsg}]`;

            // Let's indicate in the chat that tool ran
            setMessages(prev => [
              ...prev, // Keep existing (which includes the accumulated assistant msg)
              { role: 'assistant', content: `✓ ${resultMsg}` } // Feedback
            ])

          } catch (e) {
            console.error("Failed to execute tool", e);
          }
        }
      }

    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, something went wrong." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans">
      <header className="px-8 py-5 border-b bg-white flex items-center gap-3 sticky top-0 z-20">
        <div className="h-8 w-8 bg-black rounded-lg flex items-center justify-center text-white">
          <Sparkles size={16} fill="currentColor" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-gray-900">Quill Data</h1>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Transactions</h2>
            <p className="text-sm text-gray-500">
              {data.length} items • {columnFilters.length > 0 ? 'Filtered' : 'All items'}
            </p>
          </div>
          <Table
            data={data}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            sorting={sorting}
            setSorting={setSorting}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-28">
            <Chat
              messages={messages}
              onSendMessage={sendMessage}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
