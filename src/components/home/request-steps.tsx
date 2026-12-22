import Reveal from "./reveal";
import { Section, SectionHeading } from "./section";

const steps = [
  {
    status: "Pending",
    title: "A request is posted",
    text: "It carries the blood group, the hospital, the date and the time. Every pending request is on the public list.",
  },
  {
    status: "In progress",
    title: "A donor takes it",
    text: "A donor with a matching group confirms. Their name and email go to the person who asked, and the request leaves the list.",
  },
  {
    status: "Done",
    title: "The blood is given",
    text: "After the donation the requester marks it done. If plans change before that, they can cancel it instead.",
  },
];

// the three statuses a request goes through, drawn as dots on one line
export default function RequestSteps() {
  return (
    <Section id="how-it-works" labelledBy="steps-title" className="bg-card">
      <SectionHeading id="steps-title" title="How a request moves">
        Every request has one status at a time, and everyone looking at it sees the same one.
      </SectionHeading>
      <ol className="mt-10 grid md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.status} className="h-full">
            <Reveal delay={i * 0.08} className="h-full">
              <div className="relative h-full border-l pb-8 pl-6 md:border-t md:border-l-0 md:pt-8 md:pr-8 md:pb-0 md:pl-0">
                <span
                  aria-hidden
                  className={`absolute top-1 -left-[7px] size-3.5 rounded-full border-2 border-primary md:-top-[7px] md:left-0 ${i === steps.length - 1 ? "bg-primary" : "bg-card"}`}
                />
                <p className="eyebrow">
                  <span className="text-primary">{i + 1}</span> {step.status}
                </p>
                <h3 className="heading-card mt-2">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
