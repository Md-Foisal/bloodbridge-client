import RequestFlow from "./flow/request-flow";
import { SectionHeading } from "./section";

// the three statuses a request goes through. the moving parts live in ./flow.
// same box as <Section>, written out so the section can take focus: the stats band's "Donations" step lands here
export default function RequestSteps() {
  return (
    <section id="how-it-works" tabIndex={-1} aria-labelledby="steps-title" className="scroll-mt-20 border-t bg-card outline-none">
      <div className="wrap py-16 md:py-20">
        <SectionHeading id="steps-title" title="How a request moves">
          Every request has one status at a time, and everyone looking at it sees the same one.
        </SectionHeading>
        <RequestFlow />
      </div>
    </section>
  );
}
