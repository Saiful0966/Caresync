"use client";

import React, { useState } from "react";
import { Bot, Send, Sparkles, User, AlertCircle } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const QUICK_PROMPTS = [
  "My skin has rashes, which department should I book?",
  "How do I book an appointment on CareSync?",
  "Which doctor should I see for chest pain or BP?",
  "How does online video consultation payment work?",
];

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! I'm your CareSync AI Health Assistant & Support. Tell me your symptoms or ask anything about booking specialists on CareSync.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", text: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/ai-assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to respond");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 rounded-3xl bg-gradient-to-r from-blue-600 to-sky-500 p-6 text-white shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">
            CareSync AI Health Assistant
          </h1>
          <p className="text-xs text-blue-100 sm:text-sm">
            Get department suggestions & instant customer support 24/7
          </p>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="cursor-pointer rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="flex h-[460px] flex-col rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start gap-2.5 ${
                m.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-sky-50 text-blue-600"
                }`}
              >
                {m.role === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[78%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Bot className="h-4 w-4 animate-pulse text-blue-500" />
              CareSync AI is thinking...
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-slate-100 p-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms or ask a support question..."
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>

      {/* Disclaimer */}
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
        This AI assistant provides general guidance and department suggestions
        only—not a medical diagnosis or prescription.
      </p>
    </div>
  );
}