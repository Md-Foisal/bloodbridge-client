"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Loader2, MessageCircleHeart, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/lib/api";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "model"; text: string };

const SUGGESTIONS = ["Who can donate blood?", "How should I prepare before donating?", "What should I do after donating?", "How often can I donate?"];

const HELLO: Message = {
  role: "model",
  text: "Hi! Ask me anything about blood donation: who can give, how to get ready, what happens during the donation and how to recover after. For personal medical advice, please talk to a healthcare professional.",
};

// a small assistant for blood donation questions, the answer streams in from the api
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([HELLO]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history = [...messages.filter((m) => m !== HELLO), { role: "user" as const, text: question }].slice(-20);
    setMessages((m) => [...m, { role: "user", text: question }, { role: "model", text: "" }]);
    setInput("");
    setBusy(true);

    const write = (fn: (prev: string) => string) =>
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "model", text: fn(copy[copy.length - 1].text) };
        return copy;
      });

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        write(() => data.message || "Sorry, I couldn't answer right now. Please try again.");
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        write((prev) => prev + chunk);
      }
    } catch {
      write(() => "I can't reach the server right now. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed right-4 bottom-20 z-50 flex h-[min(560px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-background shadow-xl"
            aria-label="Blood donation assistant"
          >
            <header className="flex items-center justify-between border-b px-4 py-3">
              <div>
                <p className="text-sm font-semibold">{SITE_NAME} assistant</p>
                <p className="text-xs text-muted-foreground">General info, not medical advice</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon-sm" aria-label="Start over" onClick={() => setMessages([HELLO])} disabled={busy}>
                  <RotateCcw />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Close chat" onClick={() => setOpen(false)}>
                  <X />
                </Button>
              </div>
            </header>
            <div ref={list} className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line",
                    m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted",
                  )}
                >
                  {m.text || <Loader2 className="size-4 animate-spin text-muted-foreground" />}
                </div>
              ))}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => ask(s)} className="rounded-full border px-3 py-1.5 text-xs hover:bg-muted">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <form
              className="flex items-end gap-2 border-t p-3"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                rows={1}
                maxLength={1000}
                placeholder="Ask about blood donation…"
                className="max-h-28 min-h-10 resize-none"
                aria-label="Your question"
              />
              <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">
                {busy ? <Loader2 className="animate-spin" /> : <Send />}
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <Button
        size="icon-lg"
        className="fixed right-4 bottom-4 z-50 size-12 rounded-full shadow-lg"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close blood donation assistant" : "Open blood donation assistant"}
      >
        {open ? <X /> : <MessageCircleHeart />}
      </Button>
    </>
  );
}
