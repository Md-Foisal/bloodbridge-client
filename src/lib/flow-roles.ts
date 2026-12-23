import type { RequestStatus } from "./constants";

// "How a request moves": what each person sees and can do at each step, written from the app's real rules
// (server request.service: changeStatus, donate, update/remove, pending list, notifications). change it only with them

export type FlowViewer = "family" | "donor" | "everyone";

export const FLOW_VIEWERS: { value: FlowViewer; label: string }[] = [
  { value: "family", label: "Family" },
  { value: "donor", label: "Donor" },
  { value: "everyone", label: "Everyone" },
];
export const DEFAULT_VIEWER: FlowViewer = "everyone";

export type FlowStep = Exclude<RequestStatus, "canceled">;

// one short line per person per step
export const FLOW_LINES: Record<FlowStep, Record<FlowViewer, string>> = {
  pending: {
    // the requester can edit or delete it; cancel is not offered until a donor is on it
    family: "Your request is live. You can edit or delete it until a donor confirms.",
    // any logged-in, active member who did not post it can press Donate on the details page
    donor: "You see it on the open list. Log in to read the details and confirm you can give.",
    // the public list shows the card fields only; the details page needs a login
    everyone: "It appears on the public list: patient, blood group, hospital, area and time.",
  },
  inprogress: {
    // the requester gets "A donor is coming" with the donor's name; the details page shows name and email
    family: "You're told a donor is coming, with their name and email. You mark it done or cancel it.",
    // after Donate the donor sees the full details: hospital, address, time and who to contact
    donor: "You've confirmed. The details page has the hospital, address, time and the requester's contact.",
    // status is no longer pending, so it leaves the public list
    everyone: "It leaves the public list, so no one else is asked for the same blood.",
  },
  done: {
    // marked done by the requester (or a volunteer); both other parties get a notification
    family: "You mark it done once the blood is given, and the donor is thanked.",
    // the donor's last donation date moves, so the 90 day rest starts counting
    donor: "Your last donation date updates and your next date to give is counted for you.",
    // it shows up, without names, in the activity feed and the numbers on the home page
    everyone: "It counts in the numbers on the home page, without any names.",
  },
};

// the grey branch to "Canceled": the requester only while a donor is on it; volunteers and admins at any step
export const CANCEL_LINE = "The requester can cancel once a donor has confirmed. Volunteers can cancel at any step.";
// where the branch leaves from: cancel is possible from both open steps (a volunteer can cancel a pending one)
export const CANCEL_FROM: FlowStep[] = ["pending", "inprogress"];
// what canceled means for each person, if the design wants one line there too
export const CANCEL_LINES: Record<FlowViewer, string> = {
  family: "You can cancel while a donor is on it. A request no one has taken yet can simply be deleted.",
  donor: "You're told if a request you confirmed is canceled.",
  everyone: "A canceled request is never shown on the public list.",
};
