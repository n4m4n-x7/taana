"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function LoginFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      const roleHome =
        data.user?.role === "ARTISAN"
          ? "/artisan"
          : data.user?.role === "COOPERATIVE"
            ? "/cooperative"
            : data.user?.role === "REVIEWER" || data.user?.role === "ADMIN"
              ? "/admin"
              : "/buyer";
      const safeNext = nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : roleHome;
      router.push(safeNext);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto rounded-[10px] border border-border-stone bg-white p-7 sm:p-9 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-serif text-4xl text-ink">Sign in</h1>
        <p className="text-sm text-subdued">
          Access your buyer orders, workshop workspace, or cooperative console.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />
        </div>

        {error && (
          <p className="text-xs text-terracotta" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="border-t border-border-stone pt-5 space-y-3 text-xs text-subdued">
        <p>
          Evaluating for Hack Uttar Pradesh 2026?{" "}
          <Link href="/demo" className="text-forest font-medium underline underline-offset-4">
            Open isolated demo roles
          </Link>
        </p>
        <p>
          New to TAANA?{" "}
          <Link href="/register" className="text-forest font-medium underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="editorial-container py-14 sm:py-20">
      <React.Suspense fallback={<div className="text-sm text-subdued text-center">Loading…</div>}>
        <LoginFormInner />
      </React.Suspense>
    </section>
  );
}
