import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { BLOOD_GROUPS } from "./constants";
import { districtName, upazilaName, upazilasOf } from "./geo";
import { db, mongoClient } from "./mongo";
import { socialProviders } from "./social";
import { passwordProblem } from "./validation";

// skip during next build, the real check happens when the server runs
if (!process.env.BETTER_AUTH_SECRET && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

const appUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");

export const auth = betterAuth({
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET || "local-dev-secret-change-me",
  database: mongodbAdapter(db, { client: mongoClient }),
  // every logged in page load asks for one api token (the bell is on every page),
  // so that path gets more room than the default 100 per 10 s. sign in keeps its strict limit
  rateLimit: {
    customRules: {
      "/token": { window: 10, max: 300 },
    },
  },
  // google / facebook, only the ones with keys. a new social account is a donor that still has to
  // pick its group and place at /complete-profile
  socialProviders: socialProviders(),
  account: {
    // the same email on google or facebook lands on the same account
    accountLinking: { enabled: true, trustedProviders: ["google", "facebook"] },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    cookieCache: { enabled: true, maxAge: 60 },
  },
  user: {
    additionalFields: {
      // only the api server changes these, the browser can never send them
      role: { type: "string", required: false, defaultValue: "donor", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      bloodGroup: { type: "string", required: false, input: true },
      districtId: { type: "string", required: false, input: true },
      district: { type: "string", required: false, input: true },
      upazilaId: { type: "string", required: false, input: true },
      upazila: { type: "string", required: false, input: true },
    },
  },
  // the register form checks all of this too, but someone can post straight to the api
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = (ctx.body ?? {}) as Record<string, unknown>;
      const problem = passwordProblem(typeof body.password === "string" ? body.password : "");
      if (problem) throw new APIError("BAD_REQUEST", { message: problem });
      if (typeof body.image !== "string" || !body.image.startsWith("https://")) {
        throw new APIError("BAD_REQUEST", { message: "Please upload a profile photo" });
      }
      if (!BLOOD_GROUPS.includes(body.bloodGroup as (typeof BLOOD_GROUPS)[number])) {
        throw new APIError("BAD_REQUEST", { message: "Please pick your blood group" });
      }
      const districtId = String(body.districtId ?? "");
      const upazilaId = String(body.upazilaId ?? "");
      if (!districtName(districtId) || !upazilasOf(districtId).some((u) => u.id === upazilaId)) {
        throw new APIError("BAD_REQUEST", { message: "Please pick your district and upazila" });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const u = user as typeof user & { districtId?: string; upazilaId?: string };
          return {
            data: {
              ...user,
              // a new account is always an active donor, admin is made from the database
              role: "donor",
              status: "active",
              // names come from our own list, not from what the browser sent
              district: districtName(u.districtId),
              upazila: upazilaName(u.upazilaId),
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const u = user as typeof user & { districtId?: string; upazilaId?: string };
          // the place names follow the ids, the same as at sign up
          const names: Record<string, string | undefined> = {};
          if (u.districtId !== undefined) names.district = districtName(u.districtId);
          if (u.upazilaId !== undefined) names.upazila = upazilaName(u.upazilaId);
          return { data: { ...user, ...names } };
        },
      },
    },
    session: {
      create: {
        // a blocked account can't come in through google or facebook
        before: async (session, ctx) => {
          if (!ctx?.path?.startsWith("/callback") || !ObjectId.isValid(session.userId)) return;
          const found = await db.collection("user").findOne({ _id: new ObjectId(session.userId) }, { projection: { status: 1 } });
          if (found?.status === "blocked") return false;
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "1h",
        // express only needs who it is, it reads role and status from the db itself
        definePayload: ({ user }) => ({ id: user.id, email: user.email, name: user.name }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
