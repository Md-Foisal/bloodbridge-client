import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "./constants";
import { auth } from "./auth";
import { connectMongo } from "./mongo";
import { COMPLETE_PROFILE, isProfileComplete } from "./profile-complete";

// reads the session on the server, straight from the db so a role change by the admin shows at once
export async function getServerSession() {
  // headers() first: it marks the page as dynamic, so the build never tries to reach the db
  const h = await headers();
  try {
    await connectMongo();
    return await auth.api.getSession({ headers: h, query: { disableCookieCache: true } });
  } catch (err) {
    console.error("session check failed", err);
    return null;
  }
}

// for private pages: a logged in user is never sent to login on reload, the cookie is read on the server
export async function requireUser(next = "/dashboard") {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(next)}`);
  const user = session.user as typeof session.user & { role: Role; status: "active" | "blocked"; bloodGroup?: string; districtId?: string; upazilaId?: string };
  // a google or facebook account picks its group and place first
  if (!isProfileComplete(user)) redirect(`${COMPLETE_PROFILE}?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireRole(roles: Role[], next = "/dashboard") {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect("/dashboard?denied=1");
  return user;
}
