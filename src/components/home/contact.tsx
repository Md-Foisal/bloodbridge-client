"use client";

import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, Loader2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/hooks/use-current-user";
import { endpoints, errorMessage } from "@/lib/api";
import { TOPIC_LABEL, type MessageTopic } from "@/lib/messages";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./section";

// limits follow the server (contact.validation.ts)
const NAME_MAX = 80;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

// the same words the admin inbox shows (lib/messages)
type Topic = MessageTopic;
const TOPICS = (Object.keys(TOPIC_LABEL) as Topic[]).map((value) => ({ value, label: TOPIC_LABEL[value] }));

// the message box hints at what helps us most for the chosen topic (placeholder only)
const PLACEHOLDER: Partial<Record<Topic, string>> = {
  donating: "Your question about giving blood (age, medicine, travel...)",
  request: "Which request? The patient's name or hospital helps us find it.",
  site: "Which page, and what did you expect to happen?",
};

// an unsent message survives a reload or a trip to another page in this tab
const DRAFT_KEY = "bb:contact-draft";

type Fields = { name: string; email: string; message: string };
type Key = keyof Fields;
const empty: Fields = { name: "", email: "", message: "" };

function check(v: Fields) {
  const errors: Partial<Fields> = {};
  if (v.name.trim().length < 2) errors.name = "Please write your name.";
  else if (v.name.trim().length > NAME_MAX) errors.name = `Please keep your name under ${NAME_MAX} characters.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Please write a valid email address.";
  if (v.message.trim().length < MESSAGE_MIN) errors.message = `Please write at least ${MESSAGE_MIN} characters.`;
  return errors;
}

function CopyButton({ value, what }: { value: string; what: string }) {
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
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
        } catch {}
      }}
      className="relative z-10 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {done ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      <span aria-live="polite">
        <span className="max-sm:sr-only">{done ? "Copied" : "Copy"}</span>
        <span className="sr-only"> the {what}</span>
      </span>
    </button>
  );
}

// a phone / email row: the whole card calls or writes, the copy button sits above the link
function Way({ href, label, value, icon, truncate }: { href: string; label: string; value: string; icon: React.ReactNode; truncate?: boolean }) {
  return (
    <li className="relative flex items-center gap-3 rounded-xl border bg-card p-4 transition duration-200 has-[a:hover]:-translate-y-0.5 has-[a:hover]:border-foreground has-[a:hover]:shadow-sm has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring motion-reduce:transition-none motion-reduce:has-[a:hover]:translate-y-0">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">{icon}</span>
      <a href={href} className="min-w-0 flex-1 outline-none after:absolute after:inset-0 after:rounded-xl">
        <span className="eyebrow block">{label}</span>
        <span className={cn("block text-base font-semibold sm:text-lg", truncate && "truncate")}>{value}</span>
      </a>
      <CopyButton value={value} what={label.toLowerCase()} />
    </li>
  );
}

export default function Contact() {
  const { user } = useCurrentUser();
  const [values, setValues] = useState<Fields>(empty);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  // a field shows its error once it has been left, or after a send
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [sent, setSent] = useState<{ name: string; email: string } | null>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const restored = useRef(false);
  // which of name / email the visitor has typed in (or brought back from a draft): the profile does not fill those
  const [typed, setTyped] = useState<Partial<Record<Key, boolean>>>({});

  // the draft comes back after the first paint (the page itself is static), then follows every change
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      restored.current = true;
      try {
        const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null") as (Fields & { topic: Topic | null }) | null;
        if (!d) return;
        setValues((v) => ({ name: d.name || v.name, email: d.email || v.email, message: v.message || d.message || "" }));
        setTyped({ name: !!d.name, email: !!d.email });
        if (d.topic) setTopic(d.topic);
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // logged in: name and email start filled from the profile until the visitor types in that field
  const current: Fields = {
    name: typed.name ? values.name : values.name || user?.name || "",
    email: typed.email ? values.email : values.email || user?.email || "",
    message: values.message,
  };

  const send = useMutation({
    mutationFn: (body: Fields & { topic: Topic }) => endpoints.contact(body),
    onSuccess: (_data, body) => {
      setSent({ name: body.name.split(" ")[0], email: body.email });
      setValues((v) => ({ ...v, message: "" }));
      setTopic(null);
      setTouched({});
    },
  });

  useEffect(() => {
    if (sent) thanksRef.current?.focus();
  }, [sent]);

  // "Still unsure? Write to us" in the faq starts the message for the visitor and puts the cursor in it
  useEffect(() => {
    const fill = (e: Event) => {
      const start = (e as CustomEvent<string>).detail;
      setSent(null);
      setValues((v) => ({ ...v, message: !v.message.trim() || v.message.startsWith("Question:") ? start : v.message }));
      setTimeout(() => {
        const box = document.getElementById("contact-message") as HTMLTextAreaElement | null;
        if (!box) return;
        box.focus({ preventScroll: true });
        box.setSelectionRange(box.value.length, box.value.length);
      }, 60);
    };
    window.addEventListener("contact:prefill", fill);
    return () => window.removeEventListener("contact:prefill", fill);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    try {
      // nothing worth keeping (or just sent): no draft
      if (!values.message.trim() && !topic) sessionStorage.removeItem(DRAFT_KEY);
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, topic }));
    } catch {}
  }, [values, topic]);

  const set = (key: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...current, [key]: e.target.value };
    setTyped((t) => ({ ...t, [key]: true }));
    setValues(next);
    if (touched[key]) setErrors((er) => ({ ...er, [key]: check(next)[key] }));
  };
  const leave = (key: Key) => () => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((er) => ({ ...er, [key]: check(current)[key] }));
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (send.isPending) return;
    const found = check(current);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    const first = (["name", "email", "message"] as Key[]).find((k) => found[k]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    send.mutate({ name: current.name.trim(), email: current.email.trim(), message: current.message.trim(), topic: topic ?? "other" });
  }

  const err = (key: Key) => (touched[key] ? errors[key] : undefined);
  const count = values.message.length;

  const field = (key: Key) => ({
    id: `contact-${key}`,
    name: key,
    value: current[key],
    onChange: set(key),
    onBlur: leave(key),
    "aria-invalid": !!err(key),
    "aria-describedby": [err(key) && `contact-${key}-error`, key === "message" && "contact-message-count"].filter(Boolean).join(" ") || undefined,
  });
  const errorLine = (key: Key) =>
    err(key) && (
      <p id={`contact-${key}-error`} className="text-sm text-destructive">
        {err(key)}
      </p>
    );

  return (
    <Section id="contact" labelledBy="contact-title">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="min-w-0">
          <SectionHeading id="contact-title" title="Contact us">
            A question about donating, a problem with a request, or something on the site that is wrong? Call, email or
            write to us here.
          </SectionHeading>
          <ul className="mt-8 grid max-w-md grid-cols-[minmax(0,1fr)] gap-4">
            <Way href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`} label="Phone" value={CONTACT_PHONE} icon={<Phone aria-hidden className="size-5" />} />
            <Way href={`mailto:${CONTACT_EMAIL}`} label="Email" value={CONTACT_EMAIL} icon={<Mail aria-hidden className="size-5" />} truncate />
          </ul>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            Usually replies within a day <span aria-hidden>·</span> <span className="whitespace-nowrap">9 AM–9 PM (GMT+6)</span>
          </p>
          {/* need blood now: a request reaches donors, a message reaches us */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mt-8 max-w-md rounded-xl border border-dashed px-5 py-4 sm:flex-nowrap lg:flex-wrap">
            <p className="max-w-sm text-[0.9375rem] leading-snug">
              <span className="font-semibold">Need blood right now?</span>{" "}
              <span className="text-muted-foreground">Posting a request is faster than writing to us.</span>
            </p>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/dashboard/create-donation-request">
                Post a request
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>

        </div>

        <div className="min-w-0">
          <div className="rounded-xl border bg-card p-6 sm:p-8">
            {sent ? (
              <div className="contact-thanks grid min-h-[22rem] place-content-center justify-items-center gap-4 text-center" role="status">
                <span className="flex size-14 items-center justify-center rounded-full bg-success/12 text-success">
                  <Check aria-hidden className="size-7" strokeWidth={2.5} />
                </span>
                <h3 ref={thanksRef} tabIndex={-1} className="text-xl font-semibold outline-none">
                  Thanks, {sent.name}.
                </h3>
                <p className="max-w-xs text-muted-foreground">
                  We&apos;ll reply to <span className="font-semibold break-all text-foreground">{sent.email}</span> within a day.
                </p>
                <Button type="button" variant="outline" onClick={() => setSent(null)}>
                  Send another
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-5">
                <fieldset>
                  <legend className="mb-2.5 text-sm font-medium">
                    What is it about? <span className="font-normal text-muted-foreground">(optional)</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                      <label
                        key={t.value}
                        className={cn(
                          "inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm font-semibold transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card motion-reduce:transition-none",
                          topic === t.value ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground",
                        )}
                      >
                        <input
                          type="radio"
                          name="topic"
                          value={t.value}
                          checked={topic === t.value}
                          onChange={() => setTopic(t.value)}
                          className="sr-only"
                        />
                        {t.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid content-start gap-2">
                    <Label htmlFor="contact-name">Your name</Label>
                    <Input {...field("name")} autoComplete="name" maxLength={NAME_MAX + 20} />
                    {errorLine("name")}
                  </div>
                  <div className="grid content-start gap-2">
                    <Label htmlFor="contact-email">Email</Label>
                    <Input {...field("email")} type="email" autoComplete="email" />
                    {errorLine("email")}
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    {...field("message")}
                    rows={5}
                    maxLength={MESSAGE_MAX}
                    placeholder={topic ? PLACEHOLDER[topic] : undefined}
                    aria-keyshortcuts="Control+Enter Meta+Enter"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    className="min-h-32"
                  />
                  <div className="flex items-start justify-between gap-4">
                    <div>{errorLine("message")}</div>
                    <p
                      id="contact-message-count"
                      className={cn("ml-auto shrink-0 text-sm tabular-nums", count > MESSAGE_MAX * 0.9 ? "text-warn" : "text-muted-foreground")}
                    >
                      {count} / {MESSAGE_MAX}
                      <span className="sr-only"> characters</span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Button type="submit" size="lg" disabled={send.isPending} aria-disabled={send.isPending}>
                    {send.isPending && <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />}
                    {send.isPending ? "Sending…" : "Send message"}
                  </Button>
                  <p role="status" className="text-sm text-destructive">
                    {send.isError && `${errorMessage(send.error)}. You can also call or email us.`}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
