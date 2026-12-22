"use client";

import { Accordion } from "radix-ui";
import { Plus } from "lucide-react";
import { DONATION_GAP_DAYS } from "@/lib/constants";

const faqs = [
  {
    q: "How often can I give blood?",
    a: `Whole blood can be given about every ${DONATION_GAP_DAYS} days. Your profile keeps the date of your last donation and shows the day you can give again, so you do not have to count.`,
  },
  {
    q: "Does it hurt?",
    a: "You feel a short pinch when the needle goes in, and after that very little. The donation itself takes around ten minutes. Most people rest for a few minutes, have a drink and go on with their day.",
  },
  {
    q: "What should I eat before?",
    a: "Have a normal meal two to three hours before and drink plenty of water. Food with iron helps, such as lentils, eggs, leafy greens or meat. Avoid a heavy, fatty meal just before, and do not come on an empty stomach.",
  },
  {
    q: "Is my phone number public?",
    a: "No. We do not ask for a phone number when you register, and the donor search shows only your photo, name, blood group and area. If you write a number into a request yourself, the people who open that request can read it.",
  },
  {
    q: "How do I cancel a request?",
    a: "Open My Donation Requests in your dashboard. While a request is pending you can edit or delete it. Once a donor has taken it, use Cancel on that request so the donor knows not to travel.",
  },
  {
    q: "Who can see my details?",
    a: "In the donor search, visitors see your photo, name, blood group, area and whether you can give right now. Your email is not shown there. When you take a request, your name and email are added to it so the requester and the volunteers who look after requests can reach you. Full request details are shown to logged in members.",
  },
  {
    q: "Can I donate if I am on medication?",
    a: "Often yes. Many common medicines, such as those for blood pressure or mild allergies, are fine. Antibiotics, blood thinners and some others mean a wait. Tell the blood bank staff exactly what you take and they will decide.",
  },
];

// one answer open at a time. arrow keys move between the questions (radix does that part)
export default function Faq() {
  return (
    <Accordion.Root type="single" collapsible className="border-y">
      {faqs.map((item, i) => (
        <Accordion.Item key={item.q} value={item.q} className={i ? "border-t" : undefined}>
          <Accordion.Header asChild>
            <h3>
              <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[1.125rem] leading-snug font-semibold outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
                {item.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-input text-foreground transition-colors duration-150 group-data-[state=open]:border-foreground group-data-[state=open]:bg-foreground group-data-[state=open]:text-background">
                  <Plus aria-hidden className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-45 motion-reduce:transition-none" />
                </span>
              </Accordion.Trigger>
            </h3>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
            <p className="max-w-2xl pr-10 pb-6 leading-relaxed text-muted-foreground">{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
