"use client";

import { Accordion } from "radix-ui";
import { Plus } from "lucide-react";

export interface Qa {
  q: string;
  a: string[];
}

// questions that open in place, the same look as the questions on the home page. several can stay open
export default function QaList({ items, open }: { items: Qa[]; open?: string[] }) {
  return (
    <Accordion.Root type="multiple" defaultValue={open} className="border-y">
      {items.map((item, i) => (
        <Accordion.Item key={item.q} value={item.q} className={i ? "border-t" : undefined}>
          <Accordion.Header asChild>
            <h2>
              <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[1.125rem] leading-snug font-semibold outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
                {item.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-input text-foreground transition-colors duration-150 group-data-[state=open]:border-foreground group-data-[state=open]:bg-foreground group-data-[state=open]:text-background">
                  <Plus aria-hidden className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-45 motion-reduce:transition-none" />
                </span>
              </Accordion.Trigger>
            </h2>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
            <div className="space-y-3 pr-10 pb-6 leading-relaxed text-muted-foreground">
              {item.a.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
