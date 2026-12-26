"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";
import { COMPLETE_PROFILE } from "@/lib/profile-complete";
import type { ButtonProvider } from "@/lib/social";

const LABEL: Record<ButtonProvider, string> = { google: "Google" };

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[1.125rem]">
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.5 5.5 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.65Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z" />
    </svg>
  );
}

// "Continue with Google" above the email form, only when its keys are set.
// a first visit goes on to /complete-profile for the group and the place, a returning one to `next`
export default function SocialButtons({ providers, next = "/dashboard", failed }: { providers: ButtonProvider[]; next?: string; failed?: boolean }) {
  const [busy, setBusy] = useState<ButtonProvider | null>(null);
  const [error, setError] = useState(failed ? "That sign in didn't go through. Please try again, or use your email." : "");
  if (!providers.length) return null;

  async function go(provider: ButtonProvider) {
    setError("");
    setBusy(provider);
    const { error } = await signIn.social({
      provider,
      callbackURL: next,
      newUserCallbackURL: `${COMPLETE_PROFILE}?next=${encodeURIComponent(next)}`,
      errorCallbackURL: "/login?social=failed",
    });
    if (error) {
      setBusy(null);
      setError("That sign in didn't go through. Please try again, or use your email.");
    }
  }

  return (
    <div className="mb-5 grid gap-5">
      <div className="grid gap-2.5">
        {providers.map((p) => (
          <Button key={p} type="button" variant="outline" size="lg" className="w-full" disabled={busy !== null} onClick={() => go(p)}>
            {busy === p ? <Loader2 className="animate-spin" /> : <GoogleMark />}
            Continue with {LABEL[p]}
          </Button>
        ))}
      </div>
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        or with your email
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
