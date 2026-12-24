import { SITE_NAME } from "./site";

// contact messages from the home page, read by admins at /dashboard/messages

export type MessageTopic = "donating" | "request" | "site" | "other";
// "report" comes from the report link on a request, not from the contact form
export type InboxTopic = MessageTopic | "report";
export type MessageStatus = "new" | "handled";

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  message: string;
  topic?: InboxTopic;
  status?: MessageStatus;
  // set on reports
  requestId?: string | null;
  reason?: string | null;
  createdAt: string;
  handledAt?: string | null;
  handledBy?: string | null;
}

export const TOPIC_LABEL: Record<MessageTopic, string> = {
  donating: "Donating",
  request: "A request",
  site: "The site",
  other: "Other",
};

// the contact form's topics plus reports, for the admin inbox
export const INBOX_TOPIC_LABEL: Record<InboxTopic, string> = { ...TOPIC_LABEL, report: "Report" };

export const MESSAGE_FILTERS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
] as const;
export type MessageFilter = (typeof MESSAGE_FILTERS)[number]["value"];

// older messages were saved before topic and status existed
export const topicOf = (m: Pick<ContactMessage, "topic">): InboxTopic => (m.topic && m.topic in INBOX_TOPIC_LABEL ? m.topic : "other");
export const statusOf = (m: Pick<ContactMessage, "status">): MessageStatus => (m.status === "handled" ? "handled" : "new");

// the first lines of the message for the closed row, cut at a word
export function preview(text: string, max = 140) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[,.;:\s]+$/, "")}…`;
}

// "Reply by email": the admin's own mail app, with the subject and their words quoted below
export function replyHref(m: Pick<ContactMessage, "name" | "email" | "message">) {
  const subject = `Re: your message to ${SITE_NAME}`;
  const quoted = m.message
    .split(/\r?\n/)
    .map((l) => `> ${l}`)
    .join("\n");
  const body = `Hi ${m.name.split(" ")[0] || m.name},\n\n\n\n${quoted}`;
  return `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// the empty state follows the filter
export function inboxEmpty(filter: MessageFilter) {
  if (filter === "new") return { title: "No new messages", description: "Everything has been handled." };
  if (filter === "handled") return { title: "Nothing handled yet", description: "Messages you mark as handled show up here." };
  return { title: "No messages yet", description: "Messages sent from the contact form on the home page land here." };
}

// the sidebar badge: hidden at 0, "99+" past 99
export const badgeText = (n?: number) => (!n || n < 1 ? null : n > 99 ? "99+" : String(n));

// "23 Dec 2026, 10:04 AM" in Dhaka time, where the team reads the inbox
const SENT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});
export function sentAt(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : SENT.format(d).replace(/\b(am|pm)\b/, (x) => x.toUpperCase());
}
