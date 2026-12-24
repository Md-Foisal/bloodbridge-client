import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { API_URL } from "./api";
import { auth } from "./auth";

// one api read on the server with the visitor's own token, so a private page can come with its content
// already in the html. any problem gives null and the page loads it in the browser as before
// one token per request, however many reads the page makes
const serverToken = cache(async () => (await auth.api.getToken({ headers: await headers() })).token);

export async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const token = await serverToken();
    const res = await fetch(`${API_URL}/api${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { data?: T }).data ?? null;
  } catch {
    return null;
  }
}
