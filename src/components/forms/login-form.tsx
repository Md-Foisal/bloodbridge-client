"use client";

import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearToken } from "@/lib/api";
import { signIn } from "@/lib/auth-client";
import { isEmail } from "@/lib/validation";
import PasswordInput from "./password-input";

// only follow redirects inside our own site
export function safeRedirect(value: string | null, fallback = "/dashboard") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isEmail(email)) return setError("Please enter a valid email");
    if (!password) return setError("Please enter your password");

    setLoading(true);
    const { error } = await signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      const msg = error.status === 401 ? "Email or password is wrong" : error.message || "Login failed, try again";
      setError(msg);
      toast.error(msg);
      return;
    }
    clearToken();
    toast.success("Welcome back");
    router.push(safeRedirect(params.get("redirect")));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={loading} className="mt-1 w-full">
        {loading && <Loader2 className="animate-spin" />} Log in
      </Button>
    </form>
  );
}
