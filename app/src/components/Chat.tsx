import { useRef, useEffect, useState } from "react";
import type { Message } from "../types";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

interface ChatProps {
    messages: Message[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

export function Chat({ messages, onSendMessage, isLoading }: ChatProps) {
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;
        onSendMessage(input);
        setInput("");
    };

    return (
        <div className="flex flex-col h-[600px] w-full max-w-md border rounded-2xl bg-white/50 backdrop-blur-sm shadow-xl overflow-hidden ring-1 ring-gray-900/5">
            <div className="p-4 bg-white/80 border-b flex items-center gap-2 backdrop-blur-md sticky top-0 z-10">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Bot size={18} />
                </div>
                <div>
                    <h2 className="font-semibold text-sm">Data Assistant</h2>
                    <p className="text-xs text-muted-foreground">Ask me to filter or edit the table</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50/50 to-white/20">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={cn(
                            "flex w-full items-start gap-2",
                            message.role === "user" ? "justify-end" : "justify-start"
                        )}
                    >
                        {message.role === "assistant" && (
                            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center mt-1 shrink-0 text-primary">
                                <Bot size={14} />
                            </div>
                        )}
                        <div
                            className={cn(
                                "rounded-2xl px-4 py-2 text-sm max-w-[80%] shadow-sm",
                                message.role === "user"
                                    ? "bg-primary text-primary-foreground from-primary to-blue-600 bg-gradient-to-br"
                                    : "bg-white border text-foreground"
                            )}
                        >
                            {message.content}
                        </div>
                        {message.role === "user" && (
                            <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center mt-1 shrink-0 text-gray-500">
                                <User size={14} />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex w-full items-start gap-2 justify-start">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center mt-1 shrink-0 text-primary">
                            <Bot size={14} />
                        </div>
                        <div className="rounded-2xl px-4 py-2 text-sm bg-white border text-foreground shadow-sm flex items-center gap-2">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span className="text-xs text-muted-foreground">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a command..."
                        className="flex-1 min-w-0 rounded-full border bg-gray-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground h-9 w-9 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none shadow-sm"
                    >
                        <Send size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
