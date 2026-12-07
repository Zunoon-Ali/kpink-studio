"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useRef, useState } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ title: string; href: string }>;
}

const SUGGESTED_QUESTIONS = [
  "What handmade gifts do you offer?",
  "Tell me about Pipe Cleaner Bouquets",
  "How can I place a custom order?",
];

export function ChatbotWidget({ welcomeMessage }: { welcomeMessage: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionId = useRef<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: welcomeMessage },
  ]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const activeSessionId = sessionId.current ?? `sess_${crypto.randomUUID()}`;
    sessionId.current = activeSessionId;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: activeSessionId, message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer || "I'm sorry, I couldn't process that right now.",
          sources: data.sources,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Our assistant is temporarily unavailable. Please reach out on Instagram @kpinkstudioo.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[460px] w-[340px] flex-col overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-white shadow-xl sm:w-[370px]">
          <div className="flex items-center justify-between bg-[var(--kp-accent)] px-4 py-3 text-white">
            <div>
              <p className="font-serif-display text-base font-semibold">
                KPink Assistant
              </p>
              <p className="text-[11px] opacity-90">Ask about gifts & orders</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    m.role === "user"
                      ? "bg-[var(--kp-accent)] text-white"
                      : "bg-[var(--kp-cream)] text-[var(--kp-text)]"
                  }`}
                >
                  {m.content}
                </div>
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {m.sources.map((s) => (
                      <a
                        key={s.href}
                        href={s.href}
                        className="rounded-full bg-[var(--kp-soft-pink)]/60 px-2.5 py-0.5 text-[11px] text-[var(--kp-accent)] hover:underline"
                      >
                        {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs italic text-[var(--kp-text)]/60">
                Typing...
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[var(--kp-soft-pink)]/50 px-3 py-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-[var(--kp-soft-pink)] px-2.5 py-1 text-[11px] text-[var(--kp-text)] hover:bg-[var(--kp-soft-pink)]/40"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--kp-soft-pink)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English or Roman Urdu..."
              className="flex-1 rounded-full border border-[var(--kp-soft-pink)] px-3.5 py-2 text-sm outline-none focus:border-[var(--kp-accent)]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kp-accent)] text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open KPink Assistant"
          className="flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-4 py-3 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Chat with us</span>
        </button>
      )}
    </div>
  );
}
