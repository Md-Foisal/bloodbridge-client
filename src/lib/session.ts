import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "./constants";
import { auth } from "./auth";
import { connectMongo } from "./mongo";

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
  return session.user as typeof session.user & { role: Role; status: "active" | "blocked" };
}

export async function requireRole(roles: Role[], next = "/dashboard") {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect("/dashboard?denied=1");
  return user;
}
