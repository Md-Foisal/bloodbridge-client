"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { endpoints, errorMessage } from "@/lib/api";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site";
import { Section, SectionHeading } from "./section";

type Fields = { name: string; email: string; message: string };
const empty: Fields = { name: "", email: "", message: "" };

function check(v: Fields) {
  const errors: Partial<Fields> = {};
  if (v.name.trim().length < 2) errors.name = "Please write your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Please write a valid email address.";
  if (v.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

export default function Contact() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Fields>>({});

  const send = useMutation({
    mutationFn: (body: Fields) => endpoints.contact(body),
    onSuccess: () => {
      toast.success("Message sent. We will reply by email.");
      setValues(empty);
    },
  });

  // "Still unsure? Write to us" in the faq starts the message for the visitor and puts the cursor in it
  useEffect(() => {
    const fill = (e: Event) => {
      const start = (e as CustomEvent<string>).detail;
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

  const set = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = check(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    send.mutate({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
  }

  return (
    <Section id="contact" labelledBy="contact-title">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading id="contact-title" title="Contact us">
            A question about donating, a problem with a request, or something on the site that is wrong? Call, email or
            write to us here.
          </SectionHeading>
          <ul className="mt-8 grid max-w-md gap-4">
            <li>
              <a
                href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`}
                className="flex items-center gap-4 rounded-xl border bg-card p-4 hover:border-foreground"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="eyebrow block">Phone</span>
                  <span className="text-lg font-semibold">{CONTACT_PHONE}</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center gap-4 rounded-xl border bg-card p-4 hover:border-foreground"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail aria-hidden className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="eyebrow block">Email</span>
                  <span className="block truncate text-lg font-semibold">{CONTACT_EMAIL}</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <form onSubmit={submit} noValidate className="grid gap-5 rounded-xl border bg-card p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="contact-name">Your name</Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={set("name")}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={set("email")}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email && (
                <p id="contact-email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              name="message"
              rows={5}
              maxLength={2000}
              value={values.message}
              onChange={set("message")}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              className="min-h-32"
            />
            {errors.message && (
              <p id="contact-message-error" className="text-sm text-destructive">
                {errors.message}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg" disabled={send.isPending}>
              {send.isPending ? "Sending" : "Send message"}
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
              {send.isError && `${errorMessage(send.error)}. You can also call or email us.`}
              {send.isSuccess && "Thank you, your message is with us."}
            </p>
          </div>
        </form>
      </div>
    </Section>
  );
}
