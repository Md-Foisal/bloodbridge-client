"use client";

import { useEffect, useState } from "react";
import { useFlow } from "@/hooks/use-flow";

// the one place where "How a request moves" meets its data. the section itself takes plain values

type Flow = ReturnType<typeof useFlow>;
// everything the section prints, exactly as the hook hands it over
export type FlowData = Pick<Flow, "timing" | "viewers" | "defaultViewer" | "lines" | "cancel">;
export type FlowViewer = FlowData["defaultViewer"];
export type FlowStepKey = keyof FlowData["lines"];

// the order a request goes through, and the word for each status
export const FLOW_STEPS: { key: FlowStepKey; status: string; title: string }[] = [
  { key: "pending", status: "Pending", title: "A request is posted" },
  { key: "inprogress", status: "In progress", title: "A donor takes it" },
  { key: "done", status: "Done", title: "The blood is given" },
];

// the made-up request the card shows. it is labelled "Example" and never comes from the server
export const FLOW_SAMPLE = {
  group: "B−",
  hospital: "Dhaka Medical College Hospital",
  when: "24 Dec, 10:30 AM",
  states: ["Waiting for a donor", "Donor confirmed", "Blood given"],
  // made up like the rest of the card, and only ever shown on it. the face is one of the demo portraits
  donor: "Nadia S.",
  donorPhoto: "/demo-avatars/nadia.sultana.webp",
};

// dev only: lets a screenshot run feed the section without a server. set any part of what useFlow() returns,
//   window.__flowFixture = { timing: { pending: "Usually 3 h to find a donor", inprogress: null, done: null, canceled: null } }
// then run window.dispatchEvent(new Event("flowfixture")). a fixture set before the page loads is read too.
// never read in a production build
const DEV = process.env.NODE_ENV !== "production";
type Fixture = Partial<FlowData>;
type DevWindow = { __flowFixture?: Fixture };

export function useFlowData(): FlowData {
  const flow = useFlow();
  const [fixture, setFixture] = useState<Fixture>();

  useEffect(() => {
    if (!DEV) return;
    const read = () => setFixture((window as DevWindow).__flowFixture);
    read();
    window.addEventListener("flowfixture", read);
    return () => window.removeEventListener("flowfixture", read);
  }, []);

  const real: FlowData = {
    timing: flow.timing,
    viewers: flow.viewers,
    defaultViewer: flow.defaultViewer,
    lines: flow.lines,
    cancel: flow.cancel,
  };
  return DEV && fixture ? { ...real, ...fixture } : real;
}
