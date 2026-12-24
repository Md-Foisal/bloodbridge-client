// stories people write about using the site; an admin publishes them, the home page shows the newest

export type StoryRole = "donor" | "family" | "volunteer";
export type StoryStatus = "pending" | "published" | "hidden";

// a published story as the home page gets it: the person and the numbers are read live, never email or phone
export interface PublicStory {
  id: string;
  role: StoryRole;
  quote: string;
  publishedAt?: string | null;
  user: { name: string; image?: string | null; bloodGroup?: string | null; district?: string | null };
  // donor: finished donations
  donations?: number | null;
  // family: the request the story is about
  request?: { recipientName?: string; hospital?: string; district?: string; status?: string } | null;
  // volunteer: requests they moved along
  requestsHandled?: number | null;
}

// what the signed-in person may write, and what they already sent
export interface MyStory {
  id: string;
  role: StoryRole;
  quote: string;
  status: StoryStatus;
  requestId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
export interface MyStoryState {
  story: MyStory | null;
  eligible: boolean;
  roles: StoryRole[];
  // the finished request a family story is about
  requestId?: string | null;
}

// a row on the admin page
export interface AdminStory extends MyStory {
  publishedAt?: string | null;
  user: { id?: string; name: string; image?: string | null; email?: string | null };
}

export const STORY_ROLES: StoryRole[] = ["donor", "family", "volunteer"];
export const STORY_ROLE_LABEL: Record<StoryRole, string> = { donor: "Donor", family: "Family", volunteer: "Volunteer" };
export const STORY_STATUS_LABEL: Record<StoryStatus, string> = { pending: "Waiting for review", published: "Published", hidden: "Hidden" };
export const QUOTE_MIN = 40;
export const QUOTE_MAX = 320;

export function quoteError(quote: string) {
  const n = quote.trim().length;
  if (n < QUOTE_MIN) return `Write at least ${QUOTE_MIN} characters (${QUOTE_MIN - n} more)`;
  if (n > QUOTE_MAX) return `Keep it under ${QUOTE_MAX} characters`;
  return null;
}

const STATUS_WORD: Record<string, string> = { done: "done", inprogress: "in progress", pending: "open", canceled: "canceled" };

// the small line under the name, from live data
export function storyDetail(s: PublicStory) {
  if (s.role === "donor") {
    const group = s.user.bloodGroup ? `${s.user.bloodGroup.replace("-", "−")} donor` : "Donor";
    const n = s.donations ?? 0;
    return n > 0 ? `${group}, ${n} ${n === 1 ? "donation" : "donations"}` : group;
  }
  if (s.role === "family") {
    const r = s.request;
    if (!r?.recipientName) return "Posted a request";
    const at = r.hospital ? ` at ${r.hospital}` : "";
    const state = r.status ? `, ${STATUS_WORD[r.status] ?? r.status}` : "";
    return `Request for ${r.recipientName}${at}${state}`;
  }
  const where = s.user.district ? `Volunteer in ${s.user.district}` : "Volunteer";
  const n = s.requestsHandled ?? 0;
  return n > 0 ? `${where}, ${n} ${n === 1 ? "request" : "requests"} handled` : where;
}

// one tab per role in a fixed order, the newest story for each; roles with none are left out
export function storyTabs(stories: PublicStory[]) {
  const newest = (a: PublicStory, b: PublicStory) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
  return STORY_ROLES.map((role) => [...stories].filter((s) => s.role === role).sort(newest)[0]).filter((s): s is PublicStory => Boolean(s));
}

export const storyInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export type StoryActionKey = "publish" | "hide" | "delete";
// what the admin can do with a story in each tab
export function storyActions(status: StoryStatus): { key: StoryActionKey; label: string; destructive?: boolean }[] {
  const out: { key: StoryActionKey; label: string; destructive?: boolean }[] = [];
  if (status !== "published") out.push({ key: "publish", label: "Publish" });
  if (status !== "hidden") out.push({ key: "hide", label: "Hide" });
  out.push({ key: "delete", label: "Delete", destructive: true });
  return out;
}
