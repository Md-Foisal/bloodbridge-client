// google and facebook sign-in, each on only when its keys are set. the buttons follow this list,
// so before the keys are added nothing shows and nothing breaks
export type SocialProvider = "google" | "facebook";

export function socialProviders(env: Record<string, string | undefined> = process.env) {
  const on: Partial<Record<SocialProvider, { clientId: string; clientSecret: string }>> = {};
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) on.google = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET };
  if (env.FACEBOOK_CLIENT_ID && env.FACEBOOK_CLIENT_SECRET) on.facebook = { clientId: env.FACEBOOK_CLIENT_ID, clientSecret: env.FACEBOOK_CLIENT_SECRET };
  return on;
}

export function enabledSocial(env: Record<string, string | undefined> = process.env): SocialProvider[] {
  return Object.keys(socialProviders(env)) as SocialProvider[];
}

// the sign-in buttons on the login and register pages: google only. facebook stays set up above, but
// without a published facebook app its sign in works for nobody else, so it gets no button
export type ButtonProvider = "google";
export function socialButtons(env: Record<string, string | undefined> = process.env): ButtonProvider[] {
  return enabledSocial(env).filter((p): p is ButtonProvider => p === "google");
}
