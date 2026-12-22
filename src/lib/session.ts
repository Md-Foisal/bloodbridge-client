import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "./constants";
import { auth } from "./auth";
import { connectMongo } from "./mongo";

// reads the session on the server, straight from the db so a role change by the admin shows at once
export async function getServerSession() {
  await connectMongo();
  return auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true } }).catch(() => null);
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
