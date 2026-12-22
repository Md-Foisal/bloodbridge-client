"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="wrap flex flex-1 flex-col justify-center py-20 md:py-28">
      <p className="eyebrow">
        Error <span className="text-primary">/</span> something broke
      </p>
      <h1 className="heading-display mt-5">This page stopped working.</h1>
      <p className="mt-6 max-w-xl text-lg leading-[1.55] text-muted-foreground">
        It is a problem on our side, not something you did. Try again, or go back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </main>
  );
}
