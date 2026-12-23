"use client";

import Link from "next/link";
import { Accordion } from "radix-ui";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Link2, Plus, Search, X } from "lucide-react";
import { DONATION_GAP_DAYS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Group = "giving" | "privacy";
type Action = { label: string; href: string };

const faqs: { id: string; group: Group; q: string; a: string; action?: Action }[] = [
  {
    id: "how-often",
    group: "giving",
    q: "How often can I give blood?",
    a: `Whole blood can be given about every ${DONATION_GAP_DAYS} days. Your profile keeps the date of your last donation and shows the day you can give again, so you do not have to count.`,
    action: { label: "Take the Can I donate? quiz", href: "#can-i-donate" },
  },
  {
    id: "does-it-hurt",
    group: "giving",
    q: "Does it hurt?",
    a: "You feel a short pinch when the needle goes in, and after that very little. The donation itself takes around ten minutes. Most people rest for a few minutes, have a drink and go on with their day.",
  },
  {
    id: "what-to-eat",
    group: "giving",
    q: "What should I eat before?",
    a: "Have a normal meal two to three hours before and drink plenty of water. Food with iron helps, such as lentils, eggs, leafy greens or meat. Avoid a heavy, fatty meal just before, and do not come on an empty stomach.",
  },
  {
    id: "medication",
    group: "giving",
    q: "Can I donate if I am on medication?",
    a: "Often yes. Many common medicines, such as those for blood pressure or mild allergies, are fine. Antibiotics, blood thinners and some others mean a wait. Tell the blood bank staff exactly what you take and they will decide.",
    action: { label: "Take the Can I donate? quiz", href: "#can-i-donate" },
  },
  {
    id: "phone-number",
    group: "privacy",
    q: "Is my phone number public?",
    a: "No. We do not ask for a phone number when you register, and the donor search shows only your photo, name, blood group and area. If you write a number into a request yourself, the people who open that request can read it.",
  },
  {
    id: "who-sees",
    group: "privacy",
    q: "Who can see my details?",
    a: "In the donor search, visitors see your photo, name, blood group, area and whether you can give right now. Your email is not shown there. When you take a request, your name and email are added to it so the requester and the volunteers who look after requests can reach you. Full request details are shown to logged in members.",
    action: { label: "See how a request moves", href: "#how-it-works" },
  },
  {
    id: "cancel",
    group: "privacy",
    q: "How do I cancel a request?",
    a: "Open My Donation Requests in your dashboard. While a request is pending you can edit or delete it. Once a donor has taken it, use Cancel on that request so the donor knows not to travel.",
    action: { label: "Open my requests", href: "/dashboard/my-donation-requests" },
  },
];

const GROUPS: { value: "all" | Group; label: string }[] = [
  { value: "all", label: "All" },
  { value: "giving", label: "Giving blood" },
  { value: "privacy", label: "Your privacy & requests" },
];

const domId = (id: string) => `faq-${id}`;
const fromHash = () => {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  return faqs.find((f) => domId(f.id) === hash)?.id ?? null;
};

// the contact form below fills its message when asked (contact.tsx listens)
function writeToUs(start: string) {
  window.dispatchEvent(new CustomEvent("contact:prefill", { detail: start }));
}

function SearchBox({ id, value, onChange, className }: { id: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search questions
      </label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search questions"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-input bg-background pr-10 pl-10 text-[0.9375rem] outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear the search"
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

function StillUnsure({ query, className }: { query: string; className?: string }) {
  return (
    <a
      href="#contact"
      onClick={() => writeToUs(query.trim() ? `Question: ${query.trim()} ` : "Question: ")}
      className={cn("group inline-flex items-center gap-1.5 font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      Still unsure? Write to us
      <ArrowRight aria-hidden className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </a>
  );
}

function CopyLink({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      onClick={async () => {
        const url = `${window.location.origin}${window.location.pathname}#${domId(id)}`;
        try {
          await navigator.clipboard.writeText(url);
          setDone(true);
        } catch {
          window.location.hash = domId(id);
        }
      }}
      className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {done ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
      <span aria-live="polite">
        {done ? "Copied" : "Copy link"}
        <span className="sr-only">{done ? ", the link to this question" : " to this question"}</span>
      </span>
    </button>
  );
}

// the questions in two groups with a live search. several answers can be open. each has its own link (#faq-…):
// opening one puts it in the address bar without a jump, and a page opened with it opens and shows that answer
export default function Faq({ intro }: { intro: React.ReactNode }) {
  const [group, setGroup] = useState<"all" | Group>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string[]>([]);

  useEffect(() => {
    const show = () => {
      const id = fromHash();
      if (!id) return;
      setGroup("all");
      setQuery("");
      setOpen((o) => (o.includes(id) ? o : [...o, id]));
      requestAnimationFrame(() => document.getElementById(domId(id))?.scrollIntoView({ block: "start" }));
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = useMemo(
    () =>
      faqs.filter(
        (f) => (group === "all" || f.group === group) && words.every((w) => `${f.q} ${f.a}`.toLowerCase().includes(w)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [group, query],
  );

  const onOpen = (next: string[]) => {
    const added = next.find((id) => !open.includes(id));
    setOpen(next);
    if (added) history.replaceState(null, "", `#${domId(added)}`);
    else if (!next.length && window.location.hash.startsWith("#faq-")) history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      <div>
        {intro}
        <SearchBox id="faq-search-wide" value={query} onChange={setQuery} className="mt-7 hidden max-w-sm lg:block" />
        <StillUnsure query={query} className="mt-6 hidden lg:inline-flex" />
      </div>

      <div className="min-w-0">
        <SearchBox id="faq-search" value={query} onChange={setQuery} className="mb-4 lg:hidden" />
        <div role="group" aria-label="Show questions about" className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button
              key={g.value}
              type="button"
              aria-pressed={group === g.value}
              onClick={() => setGroup(g.value)}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-semibold outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                group === g.value ? "border-foreground bg-foreground text-background" : "border-input text-foreground hover:border-foreground",
              )}
            >
              {g.label}
            </button>
          ))}
        </div>

        <p role="status" className="sr-only">
          {words.length ? `${shown.length} ${shown.length === 1 ? "question matches" : "questions match"}` : ""}
        </p>

        {shown.length ? (
          <Accordion.Root type="multiple" value={open} onValueChange={onOpen} className="mt-5 border-y">
            {shown.map((item, i) => (
              <Accordion.Item key={item.id} value={item.id} id={domId(item.id)} className={cn("scroll-mt-24", i && "border-t")}>
                <Accordion.Header asChild>
                  <h3>
                    <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[1.125rem] leading-snug font-semibold outline-none hover:text-foreground/75 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card">
                      {item.q}
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-input text-foreground transition-colors duration-200 group-data-[state=open]:border-foreground group-data-[state=open]:bg-foreground group-data-[state=open]:text-background motion-reduce:transition-none">
                        <Plus aria-hidden className="size-4 transition-transform duration-250 group-data-[state=open]:rotate-45 motion-reduce:transition-none" />
                      </span>
                    </Accordion.Trigger>
                  </h3>
                </Accordion.Header>
                <Accordion.Content className="faq-content overflow-hidden">
                  <div className="max-w-2xl pr-10 pb-5">
                    <p className="leading-relaxed text-muted-foreground">{item.a}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {item.action &&
                        (item.action.href.startsWith("#") ? (
                          <a href={item.action.href} className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                            {item.action.label}
                            <ArrowRight aria-hidden className="size-4" />
                          </a>
                        ) : (
                          <Link href={item.action.href} className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                            {item.action.label}
                            <ArrowRight aria-hidden className="size-4" />
                          </Link>
                        ))}
                      <CopyLink id={item.id} />
                    </div>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed px-6 py-8 text-center">
            <p className="font-semibold">No match. Write to us below.</p>
            <p className="mt-1 text-sm text-muted-foreground">Try fewer words, or ask us directly.</p>
            <StillUnsure query={query} className="mt-3" />
          </div>
        )}
        <StillUnsure query={query} className="mt-6 lg:hidden" />
      </div>
    </div>
  );
}
