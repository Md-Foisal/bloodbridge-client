import { getSessionCookie } from "better-auth/cookies";
import { toNextJsHandler } from "better-auth/next-js";
import { after } from "next/server";
import { auth } from "@/lib/auth";
import { connectMongo } from "@/lib/mongo";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  // every page asks for the session. a guest has none, so answer right away
  // and finish connecting after that, the sign in click comes next
  if (request.url.includes("/get-session") && !getSessionCookie(request)) {
    after(() => connectMongo().catch((err) => console.error("mongo connect failed", err)));
    return handler.GET(request);
  }
  await connectMongo();
  return handler.GET(request);
}

export async function POST(request: Request) {
  await connectMongo();
  return handler.POST(request);
}
