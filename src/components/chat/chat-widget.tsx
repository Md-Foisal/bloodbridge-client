"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { chatShownOn, OPEN_CHAT_EVENT } from "@/lib/chat";
import { usePathname } from "next/navigation";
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
  text: "Questions about giving blood? Ask who can give, how to get ready, or about aftercare.",
};

// pages with a form to fill in: the round button would sit on top of the last field or the submit button

// a small assistant for blood donation questions, the answer streams in from the api
export default function ChatWidget() {
  const pathname = usePathname();
  if (!chatShownOn(pathname)) return null;
  return <Chat />;
}

// on phones the round button steps aside while the page scrolls down, so it never sits on what is being read,
// and comes back on any scroll up. when the page rests, it also stays away while a link, button, field or
// the map is under it, so it never covers something that can be tapped
const TAPPABLE = 'a,button,input,select,textarea,summary,label,[role="tab"],[role="button"],[role="link"],[tabindex]:not([tabindex="-1"]),svg[role="img"],canvas';

function useTuckedAway(button: React.RefObject<HTMLButtonElement | null>) {
  const [scrolledAway, setScrolledAway] = useState(false);
  const [covering, setCovering] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 639px)");
    let last = window.scrollY;
    let idle: ReturnType<typeof setTimeout> | undefined;
    // the button's resting spot (offset* ignore the tuck transform), probed at its centre and corners
    const check = () => {
      const b = button.current;
      if (!b || !phone.matches) return setCovering(false);
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = b;
      const points = [
        [x + w / 2, y + h / 2],
        [x + 4, y + 4],
        [x + w - 4, y + 4],
        [x + 4, y + h - 4],
        [x + w - 4, y + h - 4],
      ];
      const hit = points.some(([px, py]) =>
        document.elementsFromPoint(px, py).some((el) => el !== b && !b.contains(el) && !el.closest("[data-chat-panel]") && el.closest(TAPPABLE)),
      );
      setCovering(hit);
    };
    const onScroll = () => {
      clearTimeout(idle);
      idle = setTimeout(check, 180);
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setScrolledAway(phone.matches && y > last && y > 120);
      last = y;
    };
    const first = setTimeout(check, 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      clearTimeout(idle);
      clearTimeout(first);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [button]);
  return scrolledAway || covering;
}

function Chat() {
  const fab = useRef<HTMLButtonElement>(null);
  const tucked = useTuckedAway(fab);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, show);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, show);
  }, []);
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
            data-chat-panel
            className="fixed right-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+3.5rem)] z-50 sm:right-4 sm:bottom-20 flex h-[min(560px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-xl border bg-card shadow-lg"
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
                    m.role === "user" ? "ml-auto bg-foreground text-background" : "bg-muted",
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
        ref={fab}
        size="icon-lg"
        className={cn(
          "fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 size-11 rounded-full shadow-md transition-[translate,opacity] duration-200 motion-reduce:transition-none sm:right-4 sm:bottom-4 sm:size-12",
          tucked && !open && "pointer-events-none translate-y-4 opacity-0",
        )}
        aria-hidden={tucked && !open ? true : undefined}
        tabIndex={tucked && !open ? -1 : undefined}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close blood donation assistant" : "Open blood donation assistant"}
      >
        {open ? <X /> : <MessageCircleHeart />}
      </Button>
    </>
  );
}
